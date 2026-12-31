"""Audit the reviewed itinerary against a local The End 1.0 ROM. No ROM bytes are published.

python3 scripts/road_access.py GAME.nds [--write]
The map joins, positions, collision probes and selected gate operands are machine
checked. Checkpoint assignments are editorial. A link between two map headers
does not imply that all cells of either map are reachable in a given save.
"""
import argparse
import hashlib
import json
import struct
from collections import deque
from functools import lru_cache
from pathlib import Path

from ndspy import codeCompression, narc, rom
from audit_rom import EXPECTED, ROOT, require, word, unpack

# number, first recommended checkpoint, path of map IDs, what to do, evidence, later visits
ROUTES = [
    (29, 1, [60, 33], '从若叶镇向西，往吉花市走。中途的北门通往 46 号道路。',
     '若叶镇与道路共用室外边界。先完成开场领取伙伴的剧情，想抓精灵还要拿到球。'),
    (46, 1, [33, 134, 48], '从 29 号道路的北门进南段。夜里可以找小猫怪和皮丘。',
     '关卡与南口之间没有有效踩点事件。出北门步行 11 格就有草丛。南段可达，不能据此倒推北侧高台和黑暗穴。',
     [(5, '从烟墨市沿 45 号道路下行，走北侧高地。')]),
    (30, 1, [67, 34], '从吉花市向北找宝可梦爷爷。回程拿到球后可补抓。',
     '吉花市北口直接连草地。破旧钓竿另看吉花市脚本 #847 入口 5。'),
    (31, 1, [34, 35], '沿 30 号道路北上再向西，穿过关卡到桔梗市。',
     '黑暗穴入口前另有物件 (565,270)，受标志 1073 控制。脚本 #230 入口 7 写入该标志。进道路和进洞要分开看。',
     [(2, '回到洞口处理黑暗穴事件。')]),
    (32, 1, [73, 36], '从桔梗市南口进北段，先抓咩利羊。往连接洞穴的路还被挡着。',
     '从北界到草丛只需 4 格。南边三格路口共用标志 1076，圆朱舞场脚本 #924 入口 17 写入。实况第 3 集可对照草地和路障。',
     [(6, '推进圆朱舞场事件，路障解除后南下，沿途可钓鱼、去连接洞穴。')]),
    (36, 2, [73, 149, 40], '从桔梗市西北侧出城，处理拦路事件，往 37 号道路走。',
     '脚本 #243 入口 12 检查桔梗徽章及标志 1074。这里只按能到达西侧草地的流程安排，东口能否更早探入待核。'),
    (37, 2, [40, 41], '从 36 号道路转向北，到圆朱市前能抓到等级更高的小猫怪。',
     '南界接 36 号道路。沿途伊布事件另读脚本 #243 入口 14、标志 949。'),
    (42, 2, [78, 132, 44], '从圆朱市东门过关，打赢关卡战后先到西岸。带破旧钓竿可以试钓。',
     '关卡 #132 的脚本 #253 入口 4 有训练家 274。出关后可步行到岸边。浅葱道馆脚本 #909 入口 1 清除标志 478，关联蜜柑出场。道路脚本 #252 入口 12 写入 1085。',
     [(3, '拿到好钓竿后可以回西岸换竿。'), (4, '完成蜜柑相关剧情，穿过研钵山，去东侧草地和卡吉镇。'), (6, '能冲浪后再查水面遭遇。')]),
    (38, 3, [78, 172, 42], '从圆朱市向西出关，沿路去牧场。',
     '关卡连接已核。脚本 #248 入口 6 读取标志 1080，另有入口 3 的剧情。尚未证实西门强制检查小松徽章。',
     [(5, '取得卡吉徽章后可回访异色幼基拉斯，另查定点条件。')]),
    (39, 3, [42, 43], '沿 38 号道路向西，到牧场后向南进浅葱市。',
     '牧场路段与 38 号道路直接相邻。阶段沿用圆朱西门的推定。'),
    (40, 3, [77, 94], '浅葱市西侧可以到海边。出海去湛蓝市还得等海天庆典。',
     '海边踩点脚本 #958 入口 9 读标志 548。满金道馆脚本 #883 入口 1 在发放徽章的分支写入 548。钓点按过关后的流程保留。',
     [(8, '小茜战后处理庆典，按剧情要求带一只水系伙伴，再向南冲浪。')]),
    (44, 4, [87, 46], '从卡吉镇往东找柳伯。先在岸边钓鱼，湖心草丛得等冲浪。',
     '卡吉镇脚本 #926 入口 11 指向冰雪通路。冰雪通路脚本 #99 入口 7 设置 1089。从西界可步行到岸边，陆路到不了湖心草地。',
     [(5, '向东穿过冰雪通路去烟墨市。'), (6, '冲浪到湖心岛，才有步行遇敌。')]),
    (45, 5, [89, 47], '进烟墨市后可以从南口往下走。沿途有单向落差，先安排好回程。',
     '南口踩点 (662,198) 触发 #258 入口 9，设置 1236，回到同一地图。该段未见徽章检查，沿下坡方向可达草地。',
     [(6, '拿到冲浪后再找水面遇敌。')]),
    (33, 6, [36, 99, 37], '32 号道路南下，穿过连接洞穴到桧皮镇东边。',
     '连接洞穴 #99 两侧出口分别通往 32、33 号道路。北侧先处理舞场路障。'),
    (34, 7, [117, 171, 38], '从桐树林北出口过关，向北到满金市。',
     '按桧皮道馆和桐树林事件的顺序推定。关卡 #171 连接林口与道路。'),
    (35, 7, [76, 101, 39], '从满金市北门去自然公园方向。',
     '另一端自然公园出口有施工物件，标志 1224 由桧皮道馆脚本 #866 入口 2 写入。'),
    (41, 8, [94, 95], '从 40 号道路下水，经过漩涡列岛外围去湛蓝市。',
     '相邻格是水面。需能使用冲浪且能通过庆典路段，列岛内部还有独立条件。'),
    (47, 8, [75, 279, 151], '从湛蓝市穿过断崖入口。找上层草丛要带攀瀑。',
     '断崖入口 #279 连接湛蓝市和 47 号道路。沿岸与上层草地不在同一高度。'),
    (48, 8, [151, 152], '沿 47 号道路往北，前往狩猎地带。',
     '两条道路直接相连。断崖内部有不同出入口，先走通往北端的路线。'),
    (27, 9, [60, 31], '从若叶镇向东冲浪，前往都城瀑布。',
     '龙穴 #112 入口 4 将 16513 设为 1，若叶镇东口 #839 入口 12 此时会触发。空木研究所 #840 入口 15 将它改为 2。攻略在阿四后出发，更早能走多远待核。'),
    (26, 9, [31, 30], '穿过都城瀑布，沿 27 号道路向东再北上。',
     '联盟关卡 #213 入口 1 检查城都八枚徽章。检查位置在道路北端，不能据此认定整条路要八徽章。'),
    (43, 10, [87, 142, 45], '首次通关后先回空木研究所，再从卡吉镇北门去愤怒之湖。',
     '关卡北口 (5,3) 的守卫受 1092 控制，研究所脚本 #840 入口 1 检查 2404 并写入 1092。关卡 #255 入口 3 的小辉事件只写入 1091。'),
    (6, 10, [54, 14], '在枯叶市下船后往北走，先查城外草地。','道路接枯叶市。金黄市南门另检查 1353。',
     [(16, '火箭队基地剧情后可走南门进金黄市。')]),
    (11, 10, [54, 19], '从枯叶市向东，经关卡去 12 号道路。',
     '枯叶市脚本 #774 入口 20 清除标志 1283。按下船后的剧情安排。'),
    (12, 10, [19, 425, 20], '从 11 号道路过关。可向北去紫苑镇，也能沿海向南。记得拿厉害钓竿。',
     '关卡 #198 入口 3 有训练家 358。道路 #199 入口 9 关联连战，钓竿领取看 #200 入口 1。'),
    (8, 10, [53, 16], '从 12 号道路北上到紫苑镇，向西先到草地。','从紫苑镇边界到草地不经过金黄市关卡。西端进城另查标志 1353。',
     [(16, '基地事件后可从西端进入金黄市。')]),
    (10, 10, [53, 388, 108, 18], '紫苑镇向北先到南段。穿过岩山隧道到北段，去发电厂。',
     '南、北两段分别用地图 #388 与 #18。隧道 #108 有两侧出入口，洞内仍需绕行。'),
    (9, 10, [18, 17], '从岩山隧道北口沿 10 号道路向西去华蓝市。',
     '东端直接连 10 号道路北段，按追查发电厂零件的顺序安排。'),
    (5, 10, [52, 13], '华蓝市南侧可先查草地，继续南下进城有剧情门槛。',
     '北端接华蓝市。金黄市四个关卡均检查 1353，恢复供电不代表关卡开放。',
     [(16, '基地事件后可从北门进入金黄市。')]),
    (24, 10, [52, 28], '从华蓝市向北上桥，留好连战的回复道具。','桥头连华蓝市，脚本 #215 入口 4 有训练家 106。'),
    (25, 10, [28, 29], '过桥后从 24 号道路向东走。','西侧接 24 号道路。过桥连战和后续剧情要分开处理。'),
    (4, 10, [52, 12], '从华蓝市向西可先探东段，前往月见山注意单向地形。','华蓝市西界与东段相连。月见山剧情另看 #178 入口 4，不据此判断反向通行。'),
    (13, 12, [20, 21], '沿 12 号道路向南，有余力时可以提早探路。','脚本 #201 入口 4、7 涉及 1341、1343 和沿途挑战。第 10 段已可到上游，连战后能否直通待核。'),
    (14, 12, [21, 22], '从 13 号道路向南，前往浅红市。','脚本 #202 入口 10、11 涉及标志 1347。能否更早进入取决于 13 号道路。'),
    (15, 12, [22, 23], '从 14 号道路折向西，过关进浅红市。','脚本 #203 入口 2 关联标志 1348。上游路线可能提前。'),
    (18, 12, [56, 26], '从浅红市向西就能进草地。自行车道的条件另算。',
     '浅红市边界与草地之间没有关卡。连接 17 号道路的关卡 #423 在更西边。',
     [(14, '带上自行车，按唤醒卡比兽的路线继续北上。')]),
    (19, 12, [56, 424, 91], '浅红市南门可以到沙滩。海边有四块拦路石，别从这边找夏伯。',
     '四个物件共用 613。夏伯道馆 #15 入口 1 发放徽章后写入 613。海面可从 20 号道路一侧另行接近。',
     [(17, '从红莲镇经 20 号道路探海域。击败夏伯后再从沙滩下水。')]),
    (3, 13, [107, 11], '从月见山西口向西去尼比市。','月见山 #107 的出口接 3 号道路，按山内剧情后的行程安排。'),
    (2, 13, [51, 414, 418, 10], '尼比市南口先到东段。去西段和常磐森林时留意关卡。',
     '东段 #414 和西段 #10 通过关卡 #418 相接。常磐森林的 #173、#174 入口 2 另有徽章检查。',
     [(15, '按流程穿过常磐森林往常磐市。')]),
    (17, 14, [26, 423, 26, 25], '从 18 号道路一侧带自行车进关。卡比兽要用收音机唤醒。',
     '关卡 #211 入口 3 检查自行车。脚本 #210 入口 3 检查收音机频道 5，卡比兽为 Lv.65。'),
    (16, 14, [25, 24, 421, 422], '从自行车道向北再向东进玉虹市。','西段 #24、东段 #422 由关卡 #421 连接。脚本 #207 入口 2 检查自行车。'),
    (7, 14, [55, 15], '从玉虹市向东到城外。','玉虹市与道路相接。东侧进金黄市需标志 1353。',
     [(16, '基地事件后可从西门进入金黄市。')]),
    (1, 15, [50, 527, 9], '从常磐市南门走向真新镇。','途经关卡 #527。按常磐森林后的路线安排，沿途还涉及标志 1361。'),
    (22, 15, [50, 27], '从常磐市向西到联盟关卡。','常磐市西侧与道路直接相连。从联盟侧能否更早抵达要另核关卡通行方向。'),
    (21, 16, [49, 93], '解决火箭队基地事件后，从真新镇南侧冲浪。','真新镇南侧宽 10 格的踩点 #733 入口 10 检查 1353，未开放会被送回。基地 #91 入口 14 写入 1353。'),
    (20, 16, [57, 92], '从真新镇南下抵达红莲镇，再向东冲浪。','红莲镇东界接 20 号水道。按真新镇南口开放时间推算，双子岛剧情另算。',
     [(17, '先找青绿交谈，再去双子岛挑战夏伯。')]),
    (28, 19, [50, 27, 299, 32], '拿到常磐徽章后，回真新镇找大木博士领攀岩。从常磐市向西过 22 号道路，在联盟关卡向左到草地。',
     '道馆 #741 入口 1 发徽章后把 16534 设为 1。回城触发 #739 入口 12，改为 2。大木研究所 #738 入口 1 把 16656 改为 2 并写入 299，解除关卡 #213 西侧拦截。高台连战另读 1042。',
     [(21, '从白银山一侧回到北侧高台，准备阿伐连战。这里按实况安排，触发战斗的最早时点待核。')]),
]

# (script archive member, byte offset, opcode, first argument), pinned to EXPECTED.
# 30 set flag, 31 clear flag, 32 test flag, 294 check badge, 295 give badge.
GATES = [
    (230, 633, 30, 1073), (924, 1053, 30, 1076), (243, 606, 294, 0),
    (243, 1871, 32, 1074), (909, 943, 31, 478), (252, 1154, 30, 1085),
    (958, 196, 32, 548), (883, 597, 30, 548), (883, 616, 295, 2),
    (99, 1027, 30, 1089), (258, 1840, 30, 1236), (866, 647, 30, 1224),
    (840, 1894, 30, 1092), (840, 602, 32, 2404), (15, 207, 30, 613),
    (15, 197, 295, 14), (91, 4476, 30, 1353), (733, 394, 32, 1353),
    (185, 46, 32, 1353), (189, 35, 32, 1353), (182, 35, 32, 1353),
    (187, 46, 32, 1353), (213, 61, 32, 299), (738, 840, 30, 299),
    (741, 216, 295, 15), (739, 987, 30, 300), (223, 47, 32, 1042)
]
WATER = {16, 17, 18, 19, 21, 42}


def around(p):
    x, y = p
    return ((x+1, y), (x-1, y), (x, y+1), (x, y-1))


def build(file):
    raw = file.read_bytes()
    require(hashlib.sha256(raw).hexdigest() == EXPECTED, 'Not The End 1.0')
    game = rom.NintendoDSRom(raw)
    arm = codeCompression.decompress(game.arm9)

    def archive(path):
        return narc.NARC(game.getFileByName(path)).files

    matrices, land, zones, scripts = map(archive, ('a/0/4/1', 'a/0/6/5', 'a/0/3/2', 'a/0/1/2'))
    for member, offset, op, arg in GATES:
        require(unpack('HH', scripts[member], offset) == (op, arg), f'script {member}@{offset}')

    def header(mid, field):
        return word(arm, 0xf6390 + 24 * mid + field)

    # Variable transitions along the Dragon's Den, New Bark and Viridian routes.
    for bank, offset, op, var, value in [
        (112, 319, 41, 16648, 8), (112, 329, 41, 16513, 1), (840, 2593, 41, 16513, 2),
        (741, 246, 41, 16534, 1), (739, 93, 41, 16534, 2), (738, 188, 17, 16534, 2),
        (738, 834, 41, 16656, 2), (739, 991, 41, 16673, 1)
    ]:
        require(unpack('HHH', scripts[bank], offset) == (op, var, value), f'var {bank}@{offset}')
    for mid, offset, condition in [(50, 11, (16534, 1, 12)), (61, 23, (16648, 8, 15))]:
        require(unpack('HHH', scripts[header(mid, 8)], offset) == condition, f'init {mid}')

    @lru_cache(None)
    def tiles(mid):
        data = matrices[header(mid, 4)]
        w, h, ids, levels, prefix = data[:5]
        start = 5 + prefix
        out = {}
        for i in range(w*h):
            if ids and word(data, start + i*2) != mid:
                continue
            k = word(data, start + w*h*(2*ids + levels) + i*2)
            if k >= len(land) or len(land[k]) < 2064 or unpack('I', land[k])[0] != 2048:
                continue
            attrs = unpack('1024H', land[k], 20 + word(land[k], 18))
            for j, v in enumerate(attrs):
                out[(i % w * 32 + j % 32, i // w * 32 + j // 32)] = v
        return out

    @lru_cache(None)
    def events(mid):
        data = zones[header(mid, 16)]
        offset, sections = 0, []
        for size in (20, 32, 12, 16):
            n = unpack('I', data, offset)[0]
            offset += 4
            sections.append([unpack(f'{size//2}H', data, offset+size*i) for i in range(n)])
            offset += n*size
        return sections

    @lru_cache(None)
    def edges(a, b):
        # Resolve the actual destination index, including both sides of the same gatehouse.
        doors = [(v[:2], events(b)[2][v[3]][:2]) for v in events(a)[2] if v[2] == b]
        if doors:
            return '出入口', doors
        require(header(a, 4) == header(b, 4) == 0, f'no door {a} → {b}')
        other = tiles(b)
        links = [(p, q) for p, v in tiles(a).items() if v < 32768
                 for q in around(p) if other.get(q, 32768) < 32768]
        require(links, f'no shared border {a} → {b}')
        return '相邻格', sorted(links)

    def reach(a, b, surf=False, ledges=False, starts=None):
        # Keep objects fixed. Only take directional ledges where explicitly enabled.
        terrain = tiles(b)
        blocked = {v[12:14] for v in events(b)[1]}
        if starts is None:
            starts = [q for _, q in edges(a, b)[1]]
        dist = {q: 0 for q in starts if q not in blocked
                and (surf or terrain.get(q, 0) & 255 not in WATER)}
        queue = deque(dist)
        while queue:
            p = queue.popleft()
            for direction, q in enumerate(around(p)):
                v = terrain.get(q, 32768)
                # E, W, S, N in around(). Each ledge is passable in one direction only.
                if ledges and v & 255 == (56, 57, 59, 58)[direction]:
                    q = around(q)[direction]
                    v = terrain.get(q, 32768)
                if q in dist or q in blocked or v >= 32768 or (not surf and v & 255 in WATER):
                    continue
                dist[q] = dist[p] + 1
                queue.append(q)
        return dist

    for mid, flag, points in [(36, 1076, [(x, 305) for x in range(475, 478)]),
                              (142, 1092, [(5, 3)]), (91, 613, [(x, 458) for x in range(1203, 1207)])]:
        require(set(points) <= {v[12:14] for v in events(mid)[1] if v[4] == flag}, f'objects {mid}')
    for mid, step in [(94, (9, 252, 265, 4, 1)), (49, (10, 1034, 383, 10, 1)), (47, (9, 662, 198, 2, 1))]:
        require(step in [r[:5] for r in events(mid)[3]], f'trigger {mid}')
    for a, b, c in [(60, 33, 134), (33, 134, 48), (87, 46, 120), (120, 89, 47), (50, 27, 299), (27, 299, 32)]:
        d = reach(a, b, ledges=(b == 27))
        require(any(p in d for p, _ in edges(b, c)[1]), f'corridor {a} → {b} → {c}')
    require(not any(v[0] for i in (134, 48) for v in events(i)[3]), '46 triggers')
    require(not any(p in reach(134, 48, ledges=True) for p, _ in edges(48, 47)[1]), '46 ledges')
    downhill = reach(89, 47, ledges=True)
    require(any(p in downhill for p, _ in edges(47, 48)[1]) and (649, 289) in downhill, '45 descent')
    # Take the lower path from 28 to the mountain foot, avoiding the northern battle.
    lower = reach(299, 32)
    require((832, 277) in lower and (855, 264) not in lower, '28 lower path')
    starts = [q for p, q in edges(32, 90)[1] if p in lower]
    foot = reach(32, 90, starts=starts)
    require((827, 272) in foot and (827, 263) in foot, 'mountain foot')
    require((462, 430) not in reach(73, 36), '32 south')
    require(not any(y > 458 for x, y in reach(424, 91, True)), '19 shore')

    require(any(v[:5] == (3, 8, 8, 1, 4) and v[6:] == (1, 16656) for v in events(299)[3]), '28 gate')
    for mid in (134, 48):
        require(not any(scripts[header(mid, 8)]), '46 map init')
    probes = {}
    for a, b, spot, expected in [(134, 48, '草地', (619, 376)), (73, 36, '草地', (474, 290)),
                                 (132, 44, '岸边', (441, 176)), (87, 46, '岸边', (549, 181)),
                                 (89, 47, '草地', (647, 211)), (53, 16, '草地', (1383, 242)),
                                 (56, 26, '草地', (1166, 431)), (299, 32, '草地', (881, 274)), (49, 93, '草地', (1038, 389))]:
        d = reach(a, b, b == 93)
        t = tiles(b)
        grass = [p for p in d if t[p] & 255 in (2, 3)]
        if spot == '岸边':
            require(not grass, f'unexpected land grass on {b}')
            candidates = [p for p in d if any(t.get(q, 0) & 255 in WATER for q in around(p))]
            require(any(t[p] & 255 in (2, 3) for p in reach(a, b, True)), f'grass after surf on {b}')
        else:
            candidates = grass
        length, pos = min((d[p], p) for p in candidates)
        require(pos == expected, f'probe {b} {pos}')
        probes[b] = f'从入口边界到{spot} {pos} 共 {length} 格' + ('，含水面' if b == 93 else '，仅步行')

    result = []
    for n, stage, path, tip, proof, *later in ROUTES:
        trace = []
        for a, b in zip(path, path[1:]):
            kind, pairs = edges(a, b)
            u, v = pairs[0]
            trace.append(f'{kind}　#{a} {u} → #{b} {v}')
        if path[-1] in probes:
            trace.append(probes[path[-1]])
        result.append(dict(n=n, stage=stage, tip=tip, proof=proof, trace=trace,
                           visits=later[0] if later else []))
    require(len(result) == 47 and {r['n'] for r in result} == set(range(1, 49)) - {23}, 'coverage')
    return result, len(probes)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game', type=Path)
    parser.add_argument('--write', action='store_true')
    args = parser.parse_args()
    rows, n_probes = build(args.game)
    text = 'const roadBook = [\n' + ',\n'.join(json.dumps(r, ensure_ascii=False, separators=(',', ':'))
                                                  for r in rows) + '\n];\n'
    target = ROOT / 'data/roads.js'
    if args.write:
        target.write_text(text, encoding='utf-8')
    require(target.read_text(encoding='utf-8') == text, 'data/roads.js differs from ROM audit')
    print(f'{len(rows)} routes, {sum(len(r["trace"]) for r in rows)-n_probes} joins, {len(GATES)} flag/badge checks, 8 variable checks, {n_probes} terrain probes OK')
