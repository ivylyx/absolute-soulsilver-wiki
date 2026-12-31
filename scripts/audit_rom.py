"""Read-only consistency checks for The End 1.0. Usage: python3 scripts/audit_rom.py PATH.nds"""
import hashlib
import json
import struct
import subprocess
import sys
from pathlib import Path
from unicodedata import normalize

from ndspy import codeCompression, narc, rom

ROOT = Path(__file__).resolve().parents[1]
EXPECTED = 'c0260edfb9d2ea0ed44bb76e60c151fc6c6d383924a54e0ce4021a085a4f2f62'
TYPES = '一般 格斗 飞行 毒 地面 岩石 虫 幽灵 钢 ??? 火 水 草 电 超能力 冰 龙 恶'.split()
ORDER = (0, 1, 2, 4, 5, 3)


def require(ok, message):
    if not ok:
        raise ValueError(message)


def read_site():
    # Read the same deferred data scripts and runtime merges as the HTML build.
    code = r"""
const fs = require('node:fs'), vm = require('node:vm');
const ctx = vm.createContext({
  location:{protocol:'https:',href:'https://soulsilver-wiki.netlify.app/'}, URL,
  document:{querySelector:()=>({}),addEventListener(){}},window:{addEventListener(){}}
});
for(const [,file] of fs.readFileSync('index.html','utf8').matchAll(/<script defer src="\.\/([\w./-]+\.js)/g)){
  if(file.startsWith('data/') || ['game.js','app.js','stages.js','player.js','item-icons.js'].includes(file))
    vm.runInContext(fs.readFileSync(file,'utf8'),ctx,{filename:file});
}
process.stdout.write(vm.runInContext('JSON.stringify({dex,dexForms,learnset,compat,machines,evolutions,skills,romEffects,romWeights,romChart,romAbilities,romItems,parties,battles,foeData,events,encounters,training,stageBook,tacticRoutes,quiz,buildSpecialMoves})',ctx));
"""
    return json.loads(subprocess.check_output(['node', '-e', code], cwd=ROOT))


def unpack(fmt, data, offset=0):
    return struct.unpack_from('<' + fmt, data, offset)


def word(data, offset):
    return unpack('H', data, offset)[0]


def audit(file):
    raw = file.read_bytes()
    require(hashlib.sha256(raw).hexdigest() == EXPECTED, 'Not the documented 1.0 build')
    game = rom.NintendoDSRom(raw)
    arm = codeCompression.decompress(game.arm9)
    site = read_site()
    from lessons import tables, render
    extra = tables(game)
    require((ROOT / 'data/lessons.js').read_text(encoding='utf8') == render(extra), 'egg, tutor or price table mismatch')
    for _, mid, _, _, _, _, *egg in site['buildSpecialMoves']:
        if egg and egg[0]:
            require(mid in extra['egg'][egg[0]], 'egg move '+str(mid))
    print('OK · inheritance, tutor masks and item base prices')

    def archive(path):
        return narc.NARC(game.getFileByName(path)).files

    def item(number):
        if 328 <= number <= 427:
            return site['skills'][site['machines'][codes[number-328]]-1]['name']
        aliases = {64:'向尾喵玩偶', 233:'金属外套', 235:'龙鳞', 321:'护身防具',
                   322:'电力驱动器', 323:'火力驱动器', 458:'火山巨石', 483:'彩虹羽毛'}
        return aliases.get(number, normalize('NFKC', site['romItems'][str(number)]))

    personal = archive('a/0/0/2')
    learned = archive('a/0/3/3')
    evo = archive('a/0/3/4')
    weights = archive('a/2/1/4')[1]
    codes = ['TM%02d' % i for i in range(1, 93)] + ['HM%02d' % i for i in range(1, 9)]
    require([site['machines'][k] for k in codes] == list(unpack('100H', arm, 1046604)), 'TM/HM table')
    require(len(site['dex']) == 493 and len(site['skills']) == 467, 'Incomplete dex')
    ability_names = {0: None}
    forms = [f for group in site['dexForms'].values() for f in group]
    for row in site['dex'] + forms:
        i = row.get('slot', row['id'])
        key = str(i)
        data = personal[i]
        require([data[n] for n in ORDER] == row['stats'], f'stats {i}')
        require([word(data, 10) >> (2*n) & 3 for n in ORDER] == row['evs'], f'EVs {i}')
        require(list(dict.fromkeys(TYPES[t] for t in data[6:8])) == row['types'], f'types {i}')
        require(row['itemIds'] == list(unpack('2H', data, 12)) and row['catchRate'] == data[8], f'items {i}')
        if i <= 493:
            require(unpack('I', weights, i*4)[0] == round(10*site['romWeights'][key]), f'weight {i}')
            for num, name in zip(data[22:24], site['romAbilities'][key]):
                require(ability_names.setdefault(num, name) == name, f'ability slot {i}')
        require(list(dict.fromkeys(ability_names[n] for n in data[22:24] if n)) == row['abilities'], f'abilities {i}')
        mask = int.from_bytes(data[28:44], 'little')
        flags = [c for j, c in enumerate(codes) if mask >> j & 1]
        require(flags == (row['compat'] if i > 493 else site['compat'][key]), f'TMs {i}')
        learn = []
        for p in range(0, len(learned[i]), 2):
            v = word(learned[i], p)
            if v == 65535:
                break
            learn.append([v >> 9, v & 511])
        require(learn == (row['learnset'] if i > 493 else site['learnset'][key]), f'level moves {i}')
    edges = [(i, *unpack('3H', evo[i], p)) for i in range(1, 494)
             for p in range(0, 42, 6) if word(evo[i], p)]
    require(edges == [(e['from'], e['methodId'], e['param'], e['to']) for e in site['evolutions']], 'evolution table')
    moves = archive('a/0/1/1')
    for m in site['skills']:
        i = m['id']
        d = moves[i]
        meta = site['romEffects'][str(i)]
        fields = ('effect', 'chance', 'target', 'priority', 'flags')
        require([meta[f] for f in fields] == [word(d, 0), d[7], word(d, 8), unpack('b', d, 10)[0], d[11]], f'effect {i}')
        require([m[f] for f in ('category','power','type','accuracy','pp')] ==
                [['物理','特殊','变化'][d[2]], d[3] if d[3]>1 else None, TYPES[d[4]], d[5] or None, d[6]], f'move {i}')
    overlay = game.loadArm9Overlays([12])[12].data
    chart = {(a, b): 1 for a in TYPES for b in TYPES if '???' not in (a,b)}
    for pos in range(217976, 217976 + 112*3, 3):
        a,b,v = unpack('3B', overlay, pos)
        if a < 254:
            chart[TYPES[a],TYPES[b]] = v/10
    require(all(site['romChart'][a][b] == v for (a,b),v in chart.items()), 'type chart')
    print(f"OK · {len(site['dex'])} species + {len(forms)} forms · {len(edges)} evolutions · moves, compatibility and types")

    heads, teams = archive('a/0/5/5'), archive('a/0/5/6')
    slots = {}
    for trainer, kind, bag, team in site['parties']:
        h, data = heads[trainer], teams[trainer]
        require((kind, len(team)) == (h[1], h[3]), f'trainer {trainer}')
        require(bag == [site['romItems'][str(v)] for v in unpack('4H', h, 4) if v], f'bag {trainer}')
        custom, held = h[0] & 1, h[0] & 2
        for j, row in enumerate(team):
            p = j*(8 + custom*8 + held)
            d, _, lv, species = unpack('BBHH', data, p)
            gear = word(data, p+6) if held else 0
            attacks = list(unpack('4H', data, p+6+held)) if custom else None
            mon = [species & 1023, species >> 10, lv, gear, attacks]
            slots[trainer, j+1] = mon
            require(row == mon[:3]+[site['romItems'][str(gear)], attacks], f'member {trainer}/{j+1}')
            foe = site['foeData'][str(trainer)][j]
            require(foe['d'] == d and foe['iv'] == d*31//255, f'difficulty {trainer}/{j+1}')
    require(len(slots) == sum(h[3] for h in heads if h), 'missing team members')
    for battle in site['battles']:
        for m in battle['team']:
            actual = slots[m['rom'], m['slot']]
            require(actual == [m[k] for k in ('id','formId','lv','itemId','moveIds')], battle['name'])
    print(f"OK · {len(site['parties'])} teams · {len(slots)} members · {len(site['battles'])} featured battles")

    scripts = archive('a/0/1/2')
    zones = archive('a/0/3/2')
    trades = archive('a/1/1/2')
    pointer = unpack('I', arm, 0x47E48)[0] - 0x2000000
    stock_count = tutor_count = ground_count = 0
    def command(buf, *args):
        return struct.pack('<'+'H'*len(args), *args) in buf

    for e in site['events']:
        if 'itemIds' in e:
            require([item(i) for i in e['itemIds']] == e['items'], f"item name {e['items']}")
        if 'teachIds' in e:
            require([site['skills'][i-1]['name'] for i in e['teachIds']] == e['items'], f"tutor name {e['items']}")
        for species in e.get('held', []):
            gear = unpack('2H', personal[species], 12)
            require(e['items'][0] in [item(i) for i in gear], f'held item {species}')
            require(any(row[0] == e['place'] and row[7] == e['before'] and
                        any(i == species for i, _ in row[-1]) for row in site['encounters']), f'habitat {species}')
        label = f"{e['place']} {e['items']}"
        if e.get('before') and (e['items'] or e['pokemon']):
            require(e['url']=='qq:game' and not e.get('detached') and
                    any(k in e for k in ('script','held','fieldId','slots')), 'stage evidence '+label)
        if 'fieldId' in e:
            mid, field = e['ground'], e['fieldId']
            zone = zones[word(arm, 0xF6390+24*mid+16)]
            require(command(zone, field), 'map object '+label)
            if field >= 8000:
                ids = [word(arm,p) for p in range(0xF9D08,0xF9D08+231*8,8) if word(arm,p+6)==field-8000]
            elif field < 7000:
                local = scripts[word(arm, 0xF6390+24*mid+6)]
                entry = 4*field + unpack('I', local, 4*field-4)[0]
                ids = [word(local, entry + (4 if word(local, entry)==41 else 13))]
            else:
                offset = 4*(field-7000)
                ids = [word(scripts[141], offset+8+unpack('I', scripts[141], offset)[0])]
            require(e['itemIds'] == ids, 'field item '+label)
            ground_count += 1
        if 'script' not in e:
            continue
        script = scripts[e['script']]
        if 'stock' in e:
            idx = e['stock']
            require(command(script, 41, 32772, idx, 20, 2052), 'shop call '+label)
            pos = unpack('I', arm, pointer+4*idx)[0]-0x2000000
            ids = []
            for p in range(pos, pos+128, 2):
                num = word(arm,p)
                if num == 65535:
                    break
                if (328<=num<420) == (e.get('machine')=='技能机'):
                    ids.append(num)
            require(e['itemIds'] == ids, 'shop stock '+label)
            stock_count += 1
        else:
            for num in e.get('itemIds', []):
                require(command(script, 41, 32772, num) or command(script, 125, num), 'item script '+label)
        for num in e.get('teachIds', []):
            if num == 29:
                require(command(script,139,32774,32769,29), 'headbutt')
            else:
                require(command(script,41,32771,num) and command(script,468,32768,32771)
                        and command(script,140,32780,num), 'tutor '+label)
            tutor_count += 1
        if 'shiny' in e:
            s = e['shiny']
            if 'trade' in s:
                trade = trades[s['trade']]
                values = list(unpack('6I', trade, 4))
                require(unpack('I',trade)[0] == e['pokemon'][0] and [values[j] for j in ORDER] == s['iv'], 'trade '+label)
            else:
                p = s['offset']
                require(word(script,p)==589 and script[p+6]==1, 'shiny encounter '+label)
    for town, group, _, bank, entry, trainers, *rest in site['training']:
        for trainer in trainers:
            require(any(command(scripts[bank],213,x,y) for x in trainers for y in [0]+trainers if trainer in (x,y)), town+group)
    for key, plan in site['tacticRoutes'].items():
        species = str(plan['learner'])
        if plan.get('tm'):
            require(plan['tm'] in site['compat'][species] and site['machines'][plan['tm']] == plan['move'], key)
        else:
            require([plan['lv'], plan['move']] in site['learnset'][species], key)
        for label, place, when in plan.get('proof', []):
            name = label.split(' ', 1)[-1]
            require(any(name in e['items'] and e['place']==place and e['before']==when
                        and e['url']=='qq:game' for e in site['events']), f'supply for {key}')
    print(f'OK · {ground_count} field items · {stock_count} inventory lists · {tutor_count} tutor moves · script operands')


if __name__ == '__main__':
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    audit(Path(sys.argv[1]))
