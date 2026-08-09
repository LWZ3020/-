/* ========== 数据定义 ========== */
        const TYPES = {
            mbt: { move: 1, lat: 2, rd: 2, rl: 3, label: '主战' },
            lt: { move: 2, lat: 4, rd: 2, rl: 3, label: '轻坦' },
            spg: { move: 1, lat: 2, rd: 3, rl: 4, label: '火炮' },
            atgm: { move: 1, lat: 2, rd: 3, rl: 4, label: '导弹车' },
            aa: { move: 1, lat: 2, rd: 3, rl: 6, label: '防空' },
            plane: { move: 0, lat: 0, rd: 99, rl: 99, label: '飞机' }
        };
        const RARITY = { normal: { max: 4, label: '普通' }, elite: { max: 2, label: '精英' }, ace: { max: 1, label: '王牌' } };
        const NAT = { ussr: '苏联', us: '美国', ger: '德国', chn: '中国' };
        const NATION_ENEMIES = { ussr:['us','ger','chn'], us:['ussr','ger','chn'], ger:['us','ussr','chn'], chn:['us','ussr','ger'] };

        const ARMOR_TYPES = {
            thin_steel: { name: '薄均质钢', reduction: 0.05 },
            medium_steel: { name: '中等均质钢', reduction: 0.15 },
            thick_steel: { name: '厚均质钢', reduction: 0.25 },
            composite: { name: '复合装甲', reduction: 0.50 },
            spaced: { name: '间隙装甲', reduction: 0.30 }
        };
        // 扩充爆反类型，包含美制型号
        const ERA_TYPES = {
            // 苏/俄
            kontakt1: { name: '接触-1', hp: 1, kinetic_reduction: 0.1, chemical_reduction: 1.0 },
            kontakt5: { name: '接触-5', hp: 2, kinetic_reduction: 0.15, chemical_reduction: 1.0 },
            relikt: { name: '化石', hp: 3, kinetic_reduction: 0.2, chemical_reduction: 1.0 },
            era_light: { name: '轻型爆反', hp: 1, kinetic_reduction: 0.05, chemical_reduction: 0.8 },
            // 美制
            arat1: { name: 'ARAT-1', hp: 1, kinetic_reduction: 0.1, chemical_reduction: 0.9 },
            arat2: { name: 'ARAT-2', hp: 2, kinetic_reduction: 0.15, chemical_reduction: 0.95 }
        };

        function createAmmo(name, type, dmg, pen, hitChance, cost = 0, guidance = null) {
            return { name, type, dmg, pen, hitChance, cost, guidance };
        }

        const UNITS_DATA = {
            // ===== 苏联 / 俄罗斯 =====
            t62m1: { armor:{front:{base:'thick_steel',era:'kontakt1'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}}, ammo:[createAmmo('3BM21 APFSDS','apfsds',19,72,.97),createAmmo('3BK14M HEAT','heat',17,65,.94)] },
            t72a: { armor:{front:{base:'thick_steel',era:'kontakt1'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}}, ammo:[createAmmo('3BM22 APFSDS','apfsds',22,80,.98),createAmmo('3OF26 HE','he',12,20,.97)] },
            t72b: { armor:{front:{base:'composite',era:'kontakt5'},left:{base:'medium_steel',era:'kontakt1'},right:{base:'medium_steel',era:'kontakt1'},rear:{base:'thin_steel'}}, ammo:[createAmmo('3BM42 APFSDS','apfsds',24,85,.98),createAmmo('3OF26 HE','he',12,20,.97)] },
            t72b89: { armor:{front:{base:'composite',era:'kontakt5'},left:{base:'medium_steel',era:'kontakt5'},right:{base:'medium_steel',era:'kontakt5'},rear:{base:'thin_steel'}}, ammo:[createAmmo('3BM42 APFSDS','apfsds',25,88,.98),createAmmo('9M119 反射','atgm',27,105,.91,3,'激光驾束')] },
            t72b3: { armor:{front:{base:'composite',era:'relikt'},left:{base:'medium_steel',era:'kontakt5'},right:{base:'medium_steel',era:'kontakt5'},rear:{base:'thin_steel'}}, ammo:[createAmmo('3BM60 APFSDS','apfsds',28,96,.99),createAmmo('9M119M 反射','atgm',29,115,.92,3,'激光驾束')] },
            t80b: { armor:{front:{base:'composite',era:'kontakt1'},left:{base:'medium_steel',era:'kontakt1'},right:{base:'medium_steel',era:'kontakt1'},rear:{base:'thin_steel'}}, ammo:[createAmmo('3BM22 APFSDS','apfsds',22,80,.98),createAmmo('3OF26 HE','he',12,20,.97)] },
            t80bv: { armor:{front:{base:'composite',era:'kontakt5'},left:{base:'medium_steel',era:'kontakt5'},right:{base:'medium_steel',era:'kontakt5'},rear:{base:'thin_steel'}}, ammo:[createAmmo('3BM32 APFSDS','apfsds',25,86,.98),createAmmo('9M119 反射','atgm',27,105,.91,3,'激光驾束')] },
            t80u: { armor:{front:{base:'composite',era:'kontakt5'},left:{base:'medium_steel',era:'kontakt5'},right:{base:'medium_steel',era:'kontakt5'},rear:{base:'thin_steel'}}, ammo:[createAmmo('3BM46 APFSDS','apfsds',26,90,.99),createAmmo('3OF26 HE','he',12,20,.97),createAmmo('9M119 反射','atgm',28,110,.92,3,'激光驾束')] },
            t80bvm: { armor:{front:{base:'composite',era:'relikt'},left:{base:'medium_steel',era:'relikt'},right:{base:'medium_steel',era:'relikt'},rear:{base:'thin_steel'}}, ammo:[createAmmo('3BM60 APFSDS','apfsds',29,98,.99),createAmmo('9M119M1 反射','atgm',30,125,.92,3,'激光驾束')] },
            t90a: { armor:{front:{base:'composite',era:'kontakt5'},left:{base:'medium_steel',era:'kontakt5'},right:{base:'medium_steel',era:'kontakt5'},rear:{base:'thin_steel'}}, ammo:[createAmmo('3BM60 APFSDS','apfsds',28,95,.99),createAmmo('3OF26 HE','he',14,20,.97),createAmmo('9M119M 反射','atgm',30,120,.92,3,'线导')] },
            t90m: { armor:{front:{base:'composite',era:'relikt'},left:{base:'medium_steel',era:'relikt'},right:{base:'medium_steel',era:'relikt'},rear:{base:'thin_steel'}}, ammo:[createAmmo('3BM60 APFSDS','apfsds',30,100,.99),createAmmo('3OF26 HE','he',14,20,.97),createAmmo('9M119M1 反射','atgm',32,130,.90,3,'激光驾束')], aps:{name:'竞技场-M',front:3,left:3,right:3,rear:3,interceptTypes:['atgm','he']} },
            bmp1am: { armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}}, ammo:[createAmmo('30mm APDS','cannon',5,25,.96),createAmmo('9M117 堡垒','atgm',12,80,.90,3,'线导')] },
            bmp2: { armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}}, ammo:[createAmmo('30mm APDS','cannon',5,25,.96),createAmmo('30mm HEI','he',3,5,.94),createAmmo('9M117 堡垒','atgm',12,80,.90,3,'线导')] },
            bmp2m: { armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}}, ammo:[createAmmo('30mm APDS','cannon',6,28,.96),createAmmo('9M133M 康курс','atgm',16,100,.91,3,'激光驾束')] },
            bmp3: { armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}}, ammo:[createAmmo('30mm APDS','cannon',5,25,.96),createAmmo('100mm HE','he',10,20,.92),createAmmo('9M117 堡垒','atgm',13,85,.90,3,'线导')] },
            bmd4: { armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}}, ammo:[createAmmo('100mm HE','he',11,20,.92),createAmmo('9M117M1 堡垒','atgm',14,90,.90,3,'线导')] },
            btr82a: { armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}}, ammo:[createAmmo('30mm APDS','cannon',5,25,.95),createAmmo('30mm HEI','he',3,5,.94)] },
            msta: { armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}}, ammo:[createAmmo('152mm HE','he',24,30,.70)] },
            akatsiya: { armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}}, ammo:[createAmmo('152mm HE','he',21,28,.74)] },
            tung: { armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}}, ammo:[createAmmo('30mm 机炮','aa_gun',8,20,.85),createAmmo('9M311 导弹','aa_missile',15,60,.80,0,'无线电指令')] },
            pantsir: { armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}}, ammo:[createAmmo('30mm 机炮','aa_gun',9,20,.86),createAmmo('57E6 导弹','aa_missile',18,75,.84,0,'无线电指令')] },
            su25: { armor:null, ammo:[createAmmo('S-8KO 火箭','he',15,10,.75),createAmmo('Kh-29L','atgm',30,120,.88,0,'激光半主动'),createAmmo('KAB-500Kr','he',50,200,.92,0,'电视制导')] },
            su25t: { armor:null, ammo:[createAmmo('S-13 火箭','he',18,15,.76),createAmmo('9K121 维赫尔','atgm',38,150,.90,0,'激光驾束'),createAmmo('Kh-29T','atgm',42,170,.88,0,'电视制导')] },
            su34: { armor:null, ammo:[createAmmo('Kh-29T','atgm',42,170,.90,0,'电视制导'),createAmmo('KAB-500','he',55,200,.91,0,'制导炸弹')] },
            mig29: { armor:null, ammo:[createAmmo('GSh-30-1 机炮','cannon',10,35,.84),createAmmo('Kh-29','atgm',32,120,.86,0,'激光制导')] },

            // ===== 美国 =====
            m48a2: { armor:{front:{base:'thick_steel'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}}, ammo:[createAmmo('M728 APDS','apfsds',18,68,.96),createAmmo('M456 HEAT','heat',17,65,.94)] },
            m60a1: { armor:{front:{base:'thick_steel'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}}, ammo:[createAmmo('M728 APDS','apfsds',19,72,.97),createAmmo('M456A2 HEAT','heat',18,70,.95)] },
            m60a3: { armor:{front:{base:'thick_steel',era:'era_light'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}}, ammo:[createAmmo('M735 APFSDS','apfsds',22,80,.98),createAmmo('M456 HEAT','heat',20,75,.95)] },
            m1ip: { armor:{front:{base:'composite'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}}, ammo:[createAmmo('M774 APFSDS','apfsds',25,86,.98),createAmmo('M830 HEAT','heat',22,80,.95)] },
            m1: { armor:{front:{base:'composite'},left:{base:'medium_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}}, ammo:[createAmmo('M829 APFSDS','apfsds',26,90,.99),createAmmo('M830 HEAT','heat',22,80,.95)] },
            m1a1: { armor:{front:{base:'composite'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}}, ammo:[createAmmo('M829A1 APFSDS','apfsds',28,95,.99),createAmmo('M830A1 HEAT','heat',25,80,.95)] },
            m1a1ha: { armor:{front:{base:'composite'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}}, ammo:[createAmmo('M829A1 APFSDS','apfsds',29,98,.99),createAmmo('M830A1 HEAT','heat',25,82,.95)] },
            m1a2: { armor:{front:{base:'composite',era:'arat1'},left:{base:'medium_steel',era:'arat1'},right:{base:'medium_steel',era:'arat1'},rear:{base:'thin_steel'}}, ammo:[createAmmo('M829A2 APFSDS','apfsds',30,100,.99),createAmmo('M830A1 HEAT','heat',25,80,.95)] },
            sep2: { armor:{front:{base:'composite',era:'arat2'},left:{base:'medium_steel',era:'arat2'},right:{base:'medium_steel',era:'arat2'},rear:{base:'thin_steel'}}, ammo:[createAmmo('M829A3 APFSDS','apfsds',31,103,.99),createAmmo('M1028 Canister','he',12,15,.93)], aps:{name:'Trophy',front:2,left:2,right:2,rear:2,interceptTypes:['atgm','he']} },
            sep3: { armor:{front:{base:'composite',era:'arat2'},left:{base:'medium_steel',era:'arat2'},right:{base:'medium_steel',era:'arat2'},rear:{base:'thin_steel'}}, ammo:[createAmmo('M829A4 APFSDS','apfsds',32,105,.99),createAmmo('M1147 AMP','he',18,25,.95)], aps:{name:'Trophy',front:3,left:3,right:3,rear:3,interceptTypes:['atgm','he']} },
            bradley: { armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}}, ammo:[createAmmo('25mm APDS','cannon',5,28,.96),createAmmo('TOW-2','atgm',16,100,.91,3,'线导')] },
            bradleya4: { armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}}, ammo:[createAmmo('25mm APDS','cannon',6,30,.97),createAmmo('TOW-2B','atgm',18,110,.90,3,'线导')] },
            m1128: { armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}}, ammo:[createAmmo('M900 APFSDS','apfsds',21,78,.97),createAmmo('M456 HEAT','heat',17,65,.94)] },
            m109: { armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}}, ammo:[createAmmo('155mm HE','he',23,28,.72)] },
            m109a7: { armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}}, ammo:[createAmmo('155mm HE','he',25,30,.76)] },
            m163: { armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}}, ammo:[createAmmo('20mm Vulcan','aa_gun',8,18,.87)] },
            avenger: { armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}}, ammo:[createAmmo('Stinger','aa_missile',16,65,.83,0,'红外制导')] },
            a10: { armor:null, ammo:[createAmmo('GAU-8 机炮','cannon',12,40,.85),createAmmo('AGM-65 小牛','atgm',35,150,.90,0,'电视制导'),createAmmo('CBU-87 集束炸弹','he',28,60,.78)] },
            a10c: { armor:null, ammo:[createAmmo('GAU-8 机炮','cannon',12,40,.87),createAmmo('AGM-65D','atgm',38,155,.91,0,'红外成像'),createAmmo('GBU-12','he',48,190,.92,0,'激光制导')] },
            f16c: { armor:null, ammo:[createAmmo('M61A1 机炮','cannon',10,35,.86),createAmmo('GBU-12','he',45,180,.92,0,'激光制导'),createAmmo('AGM-65','atgm',32,140,.88,0,'电视制导')] },
            f15e: { armor:null, ammo:[createAmmo('GBU-12','he',50,200,.92,0,'激光制导'),createAmmo('AGM-130','atgm',48,210,.90,0,'电视制导'),createAmmo('AIM-120','aa_missile',40,180,.95,0,'主动雷达')] }
            ,t34_85:{armor:{front:{base:'medium_steel'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('85mm APHE','cannon',17,52,.92),createAmmo('85mm APCBC','cannon',19,58,.90)]}
            ,is2:{armor:{front:{base:'thick_steel'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('122mm BR-471','cannon',27,55,.82),createAmmo('122mm BR-471B','cannon',31,68,.78)]}
            ,is3:{armor:{front:{base:'thick_steel'},left:{base:'thick_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('122mm BR-471B','cannon',30,65,.80)]}
            ,t54_49:{armor:{front:{base:'thick_steel'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('100mm APDS','apfsds',22,72,.91),createAmmo('100mm HEAT-FS','heat',20,65,.88)]}
            ,t54_51:{armor:{front:{base:'thick_steel'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('100mm APDS','apfsds',25,80,.93),createAmmo('100mm HEAT-FS','heat',22,68,.89)]}
            ,t55am1:{armor:{front:{base:'thick_steel',era:'era_light'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('100mm APFSDS','apfsds',27,88,.94),createAmmo('9M117','atgm',28,100,.86,2,'线导')]}
            ,t72av:{armor:{front:{base:'composite',era:'era_light'},left:{base:'medium_steel',era:'era_light'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('3BM22','apfsds',28,92,.95),createAmmo('9M119','atgm',31,105,.86,2,'炮射制导')]}
            ,t80ud:{armor:{front:{base:'composite',era:'era_light'},left:{base:'medium_steel',era:'era_light'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('3BM46','apfsds',31,100,.96),createAmmo('9M119M','atgm',34,115,.87,2,'炮射制导')]}
            ,t90a2006:{armor:{front:{base:'composite',era:'era_light'},left:{base:'medium_steel',era:'era_light'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('3BM44M','apfsds',32,103,.96),createAmmo('9M119M1','atgm',35,120,.88,2,'炮射制导')]}
            ,sprut2s25:{armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('125mm APFSDS','apfsds',25,90,.91),createAmmo('9M119','atgm',28,105,.84,2,'炮射制导')]}
            ,gvozdika2s1:{armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('122mm HE','he',20,28,.72)]}
            ,bm21:{armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('122mm火箭齐射','he',30,18,.68)]}
            ,shilka:{armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('23mm 2A7','aa_gun',7,16,.86)]}
            ,strela10:{armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('9M37','aa_missile',16,65,.82,0,'红外制导')]}
            ,su17:{armor:null,ammo:[createAmmo('S-5火箭','he',14,10,.73),createAmmo('FAB-500','he',42,80,.83),createAmmo('Kh-23M','atgm',28,95,.82,0,'无线电指令')]}
            ,su27:{armor:null,ammo:[createAmmo('GSh-30-1','cannon',10,35,.84),createAmmo('Kh-29L','atgm',36,125,.88,0,'激光制导')]}
            ,mig23mld:{armor:null,ammo:[createAmmo('GSh-23L','cannon',9,30,.84),createAmmo('Kh-23M','atgm',27,95,.82,0,'无线电指令')]}
            ,m4a3e2:{armor:{front:{base:'thick_steel'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('75mm APCBC','cannon',15,48,.92)]}
            ,m26:{armor:{front:{base:'thick_steel'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('90mm AP','apfsds',20,60,.88),createAmmo('90mm APCBC','cannon',18,52,.91)]}
            ,t32:{armor:{front:{base:'thick_steel'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('90mm APCR','apfsds',22,72,.88)]}
            ,m47:{armor:{front:{base:'thick_steel'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('90mm AP','apfsds',20,67,.92),createAmmo('M431 HEAT-FS','heat',21,78,.91)]}
            ,m60a2:{armor:{front:{base:'thick_steel'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('MGM-51','atgm',28,95,.82,2,'炮射制导'),createAmmo('152mm HE','he',23,30,.78)]}
            ,m1a1hc:{armor:{front:{base:'composite'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('M829','apfsds',28,98,.99),createAmmo('M830A1','heat',25,82,.95)]}
            ,m1a1click:{armor:{front:{base:'composite',era:'arat2'},left:{base:'medium_steel',era:'era_light'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('M829A2','apfsds',30,101,.99),createAmmo('M830A1','heat',25,82,.95)]}
            ,t92:{armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('76mm APDS','apfsds',18,68,.94),createAmmo('76mm HEAT-FS','heat',17,65,.91)],sp:['wheel3','drone']}
            ,m551:{armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('152mm HEAT','heat',21,72,.88),createAmmo('MGM-51','atgm',28,100,.84,2,'炮射制导')],sp:['drone']}
            ,m3a3:{armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('25mm APDS','cannon',6,32,.96),createAmmo('TOW-2','atgm',17,100,.92,3,'线导')],sp:['slow','drone']}
            ,lav_ad:{armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('25mm APDS','aa_gun',8,22,.88)]}
            ,m247:{armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('40mm Bofors','aa_gun',10,28,.84)]}
            ,m901:{armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('TOW-2','atgm',20,115,.92,3,'线导')]}
            ,m109a1:{armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('155mm M107 HE','he',22,28,.73)]}
            ,mlrs:{armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('M26火箭齐射','he',32,22,.68)]}
            ,xm800t:{armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('20mm机炮','cannon',5,24,.91)],sp:['wheel3','drone']}
            ,f84:{armor:null,ammo:[createAmmo('12.7mm机枪','cannon',7,18,.80),createAmmo('500lb炸弹','he',25,55,.78)]}
            ,f86f2:{armor:null,ammo:[createAmmo('20mm M39','cannon',9,28,.83),createAmmo('FFAR火箭','he',14,14,.74)]}
            ,f4e:{armor:null,ammo:[createAmmo('20mm M61','cannon',10,32,.84),createAmmo('GBU-8','he',38,180,.89,0,'电视制导'),createAmmo('AGM-12','atgm',28,100,.84,0,'无线电指令')]}
            ,f5e:{armor:null,ammo:[createAmmo('20mm M39','cannon',10,32,.85),createAmmo('GBU-8','he',40,180,.89,0,'电视制导'),createAmmo('AGM-65','atgm',31,135,.87,0,'电视制导')]}
      
            ,kv1:{armor:{front:{base:'thick_steel'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('76mm F-34 APHE','cannon',18,48,.90)]}
            ,kv2:{armor:{front:{base:'thick_steel'},left:{base:'thick_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('152mm APHE','cannon',29,62,.72),createAmmo('152mm HE','he',25,30,.76)]}
            ,su85:{armor:{front:{base:'medium_steel'},left:{base:'medium_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('85mm APHE','cannon',21,55,.88)]}
            ,su100:{armor:{front:{base:'thick_steel'},left:{base:'medium_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('100mm BR-412B','apfsds',24,70,.86)]}
            ,isu152:{armor:{front:{base:'thick_steel'},left:{base:'medium_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('152mm APHE','cannon',31,68,.72),createAmmo('152mm HE','he',27,30,.76)]}
            ,t34_57:{armor:{front:{base:'medium_steel'},left:{base:'medium_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('57mm APHE','cannon',17,60,.91)]}
            ,t44:{armor:{front:{base:'thick_steel'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('85mm APHE','cannon',20,58,.90)]}
            ,t10m:{armor:{front:{base:'thick_steel'},left:{base:'thick_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('122mm APDS','apfsds',30,78,.84),createAmmo('122mm HE','he',25,30,.78)]}
            ,zsu57:{armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('57mm 机炮','aa_gun',10,35,.82)]}
            ,il10:{armor:null,ammo:[createAmmo('23mm机炮','cannon',8,28,.82),createAmmo('250kg炸弹','he',28,80,.80)]}
            ,mig15bis:{armor:null,ammo:[createAmmo('37mm机炮','cannon',12,32,.78),createAmmo('23mm机炮','cannon',8,26,.82)]}
            ,mig17:{armor:null,ammo:[createAmmo('37mm机炮','cannon',12,32,.80),createAmmo('S-5火箭','he',14,12,.74)]}
            ,bmp1:{armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('73mm HEAT','heat',13,75,.86),createAmmo('9M14 Malyutka','atgm',15,85,.82,2,'线导')]}
            ,zsu37:{armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('37mm机炮','aa_gun',8,24,.84)]}
            ,t62:{armor:{front:{base:'thick_steel'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('115mm APFSDS','apfsds',23,76,.94),createAmmo('115mm HEAT-FS','heat',19,68,.91)]}
            ,m4a1:{armor:{front:{base:'medium_steel'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('75mm M3 APCBC','cannon',16,50,.91)]}
            ,m4a3:{armor:{front:{base:'medium_steel'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('76mm M62 APCBC','cannon',18,55,.92)]}
            ,m6a1:{armor:{front:{base:'thick_steel'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('76mm APHE','cannon',17,55,.89)]}
            ,m36:{armor:{front:{base:'medium_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('90mm APCBC','cannon',22,64,.88)]}
            ,m41:{armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('76mm APDS','apfsds',19,70,.93),createAmmo('76mm HEAT-FS','heat',17,68,.90)],sp:['wheel3','drone']}
            ,m46:{armor:{front:{base:'thick_steel'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('90mm AP','cannon',20,66,.91),createAmmo('90mm HEAT-FS','heat',19,72,.89)]}
            ,m103:{armor:{front:{base:'thick_steel'},left:{base:'thick_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('120mm AP','cannon',30,72,.80),createAmmo('120mm HEAT','heat',24,80,.84)]}
            ,m42:{armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('40mm Bofors','aa_gun',10,28,.84)]}
            ,m19:{armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('40mm Bofors','aa_gun',9,26,.82)]}
            ,f80:{armor:null,ammo:[createAmmo('12.7mm机枪','cannon',7,18,.80),createAmmo('500lb炸弹','he',24,55,.78)]}
            ,f9f:{armor:null,ammo:[createAmmo('20mm机炮','cannon',9,28,.82),createAmmo('火箭弹','he',14,14,.74)]}
            ,f100:{armor:null,ammo:[createAmmo('20mm M39','cannon',10,32,.84),createAmmo('M117炸弹','he',28,70,.80)]}
            ,m48a1:{armor:{front:{base:'thick_steel'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('90mm APDS','apfsds',20,70,.95),createAmmo('90mm HEAT-FS','heat',18,70,.93)]}
            ,m60:{armor:{front:{base:'thick_steel'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('105mm M68 APDS','apfsds',22,78,.97),createAmmo('M456 HEAT-FS','heat',20,75,.94)]}
            ,m551a1:{armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('152mm HEAT','heat',21,72,.88),createAmmo('MGM-51','atgm',28,100,.84,2,'炮射制导')],sp:['drone']}
            ,m109g:{armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('155mm HE','he',22,28,.72)]}
            ,f4c:{armor:null,ammo:[createAmmo('20mm M61','cannon',10,32,.83),createAmmo('AGM-12','atgm',28,100,.84,0,'无线电指令'),createAmmo('炸弹','he',36,120,.86)]}
            ,f8e:{armor:null,ammo:[createAmmo('20mm机炮','cannon',9,30,.83),createAmmo('Zuni火箭','he',18,18,.76)]},
        
            // ===== 德国（联邦德国/西德）===== 
            panzer4h:{armor:{front:{base:'medium_steel'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('75mm KwK40 APCBC','ap',18,120,.94),createAmmo('75mm HE','he',12,20,.9)]},
            pantherd:{armor:{front:{base:'thick_steel'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('75mm KwK42 APCBC','ap',22,150,.95),createAmmo('75mm HE','he',12,20,.9)]},
            tiger2h:{armor:{front:{base:'thick_steel'},left:{base:'thick_steel'},right:{base:'medium_steel'},rear:{base:'medium_steel'}},ammo:[createAmmo('88mm KwK43 APCBC','ap',30,190,.95),createAmmo('88mm HE','he',15,25,.9)]},
            jagdpanther:{armor:{front:{base:'thick_steel'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('88mm Pak43 APCBC','ap',28,190,.94),createAmmo('88mm HE','he',14,25,.9)]},
            jpz38t:{armor:{front:{base:'medium_steel'},left:{base:'medium_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('75mm Pak39 APCBC','ap',18,125,.93)]},
            m41g:{armor:{front:{base:'medium_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('76mm M32 APCBC','ap',17,135,.95),createAmmo('76mm HEAT','heat',20,160,.9)]},
            m47g:{armor:{front:{base:'thick_steel'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('90mm M36 APCBC','ap',22,150,.95),createAmmo('90mm HEATFS','heat',27,320,.92)]},
            m48a2cg:{armor:{front:{base:'thick_steel'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('90mm DM12 HEATFS','heat',28,400,.93),createAmmo('90mm DM13 APCR','ap',21,180,.94)]},
            leopard1g:{armor:{front:{base:'medium_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('105mm DM13 APDS','ap',25,350,.96),createAmmo('105mm DM12 HEATFS','heat',29,400,.93)]},
            mardera1:{armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('20mm Rh202 AP-T','cannon',12,55,.9),createAmmo('Milan ATGM','atgm',27,500,.85)]},
            gepardg:{armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('35mm DM23 APDS','aa_cannon',10,80,.9)]},
            leo1a1a1g:{armor:{front:{base:'medium_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('105mm DM23 APFSDS','apfsds',30,330,.96),createAmmo('105mm DM12 HEATFS','heat',29,400,.93)]},
            tamg:{armor:{front:{base:'medium_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('105mm DM33 APFSDS','apfsds',32,400,.96),createAmmo('105mm DM12 HEATFS','heat',28,400,.93)]},
            kpz70g:{armor:{front:{base:'composite'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('152mm APFSDS','apfsds',36,380,.93),createAmmo('152mm MGM-51B ATGM','atgm',38,600,.84)]},
            leopard2k:{armor:{front:{base:'composite'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('120mm DM13 APFSDS','apfsds',39,400,.97),createAmmo('120mm DM12 HEATFS','heat',31,480,.94)]},
            leopard2a4g:{armor:{front:{base:'composite'},left:{base:'composite'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('120mm DM23 APFSDS','apfsds',43,430,.97),createAmmo('120mm DM12 HEATFS','heat',32,480,.94)]},
            gepard1a2:{armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('35mm DM33 APDS','aa_cannon',11,90,.91)]},
            f84f_g:{armor:null,ammo:[createAmmo('12.7mm机枪','cannon',7,35,.84),createAmmo('火箭弹','he',17,35,.78)]},
            f4f_g:{armor:null,ammo:[createAmmo('20mm M61','cannon',10,32,.85),createAmmo('AIM-9J','atgm',22,0,.82),createAmmo('炸弹','he',35,80,.86)]},
            mig21mf_g:{armor:null,ammo:[createAmmo('23mm GSh-23L','cannon',12,45,.84),createAmmo('R-3S','atgm',20,0,.8),createAmmo('炸弹','he',30,70,.85)]},
            tornado_g:{armor:null,ammo:[createAmmo('27mm BK-27','cannon',14,50,.86),createAmmo('AGM-65B','atgm',32,700,.84),createAmmo('炸弹','he',45,100,.86)]},

            // ===== 中国 =====
            t3485gai:{armor:{front:{base:'medium_steel'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('85mm APHE','ap',20,120,.94),createAmmo('85mm HE','he',12,20,.9)]},
            is2cn:{armor:{front:{base:'thick_steel'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('122mm APHE','ap',30,180,.93),createAmmo('122mm HE','he',18,30,.9)]},
            su100cn:{armor:{front:{base:'thick_steel'},left:{base:'medium_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('100mm APHE','ap',25,170,.94),createAmmo('100mm HE','he',14,25,.9)]},
            pt76cn:{armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('76mm HEAT','heat',22,200,.9),createAmmo('76mm HE','he',14,25,.9)]},
            type59cn:{armor:{front:{base:'medium_steel'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('100mm Type 59 APHE','ap',22,150,.95),createAmmo('100mm Type 56 HEATFS','heat',27,350,.92)]},
            type62cn:{armor:{front:{base:'medium_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('85mm Type 62 APHE','ap',19,120,.94),createAmmo('85mm HEATFS','heat',22,300,.9)]},
            type63cn:{armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('85mm Type 62 APHE','ap',19,120,.94),createAmmo('85mm HEATFS','heat',22,300,.9)]},
            type69cn:{armor:{front:{base:'medium_steel'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('100mm Type 69 APFSDS','apfsds',28,330,.95),createAmmo('100mm HEATFS','heat',27,400,.92)]},
            type69iia:{armor:{front:{base:'medium_steel'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('100mm Type 69-II APFSDS','apfsds',29,350,.95),createAmmo('100mm HEATFS','heat',27,400,.92)]},
            ztz59d1cn:{armor:{front:{base:'medium_steel',era:'era_light'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('105mm Type 83 APFSDS','apfsds',30,350,.95),createAmmo('105mm HEATFS','heat',28,400,.92)]},
            ztz88bcn:{armor:{front:{base:'composite'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('105mm Type 83 APFSDS','apfsds',31,338,.96),createAmmo('105mm HEATFS','heat',28,400,.93)]},
            ztz88acn:{armor:{front:{base:'composite'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('105mm APFSDS','apfsds',32,400,.96),createAmmo('105mm HEATFS','heat',29,400,.93)]},
            ptz89cn:{armor:{front:{base:'medium_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('120mm APFSDS','apfsds',34,400,.95),createAmmo('120mm HEATFS','heat',30,480,.92)]},
            ztz96cn:{armor:{front:{base:'composite'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('125mm Type 88 APFSDS','apfsds',37,430,.96),createAmmo('125mm HEATFS','heat',30,480,.93)]},
            ztz96acn:{armor:{front:{base:'composite',era:'era_light'},left:{base:'composite',era:'era_light'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('125mm APFSDS','apfsds',39,470,.96),createAmmo('125mm GP125 ATGM','atgm',37,600,.87)]},
            ztz99cn:{armor:{front:{base:'composite',era:'kontakt1'},left:{base:'composite',era:'kontakt1'},right:{base:'medium_steel'},rear:{base:'thin_steel'}},aps:null,ammo:[createAmmo('125mm APFSDS','apfsds',41,500,.97),createAmmo('125mm GP125 ATGM','atgm',38,600,.88)]},
            zbd04a_cn:{armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('100mm炮射导弹','atgm',28,600,.86),createAmmo('30mm机炮','cannon',12,70,.9)]},
            pgz09cn:{armor:{front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}},ammo:[createAmmo('35mm高炮','aa_cannon',11,90,.91)]},
            j6acn:{armor:null,ammo:[createAmmo('30mm机炮','cannon',12,45,.84),createAmmo('火箭弹','he',17,35,.78)]},
            j7ecn:{armor:null,ammo:[createAmmo('30mm机炮','cannon',12,45,.85),createAmmo('PL-5B','atgm',22,0,.82),createAmmo('火箭弹','he',20,35,.8)]},
            q5cn:{armor:null,ammo:[createAmmo('23mm机炮','cannon',11,42,.84),createAmmo('炸弹','he',38,80,.86)]},
            j8fcn:{armor:null,ammo:[createAmmo('23mm机炮','cannon',12,45,.85),createAmmo('PL-5E','atgm',24,0,.84),createAmmo('火箭弹','he',22,40,.82)]},
            j10ccn:{armor:null,ammo:[createAmmo('23mm机炮','cannon',13,45,.86),createAmmo('PL-8','atgm',26,0,.86),createAmmo('炸弹','he',42,90,.87)]},

        };

        const CARDS_BASE = [
            // 苏联 / 俄罗斯：低费老车 → 中期主力 → 顶级主战 → 支援体系
            {id:'t62m1',n:'T-62M-1',nat:'ussr',tp:'mbt',rar:'normal',cost:6,hp:34},
            {id:'t72a',n:'T-72A',nat:'ussr',tp:'mbt',rar:'normal',cost:8,hp:38},
            {id:'t72b',n:'T-72B',nat:'ussr',tp:'mbt',rar:'normal',cost:10,hp:42},
            {id:'t72b89',n:'T-72B(1989)',nat:'ussr',tp:'mbt',rar:'elite',cost:12,hp:43},
            {id:'t72b3',n:'T-72B3',nat:'ussr',tp:'mbt',rar:'elite',cost:15,hp:48},
            {id:'t80b',n:'T-80B',nat:'ussr',tp:'mbt',rar:'normal',cost:10,hp:40},
            {id:'t80bv',n:'T-80BV',nat:'ussr',tp:'mbt',rar:'elite',cost:12,hp:44},
            {id:'t80u',n:'T-80U',nat:'ussr',tp:'mbt',rar:'elite',cost:13,hp:46},
            {id:'t80bvm',n:'T-80BVM',nat:'ussr',tp:'mbt',rar:'ace',cost:19,hp:53},
            {id:'t90a',n:'T-90A',nat:'ussr',tp:'mbt',rar:'elite',cost:14,hp:46},
            {id:'t90m',n:'T-90M·竞技场',nat:'ussr',tp:'mbt',rar:'ace',cost:20,hp:54},
            {id:'bmp1am',n:'BMP-1AM',nat:'ussr',tp:'lt',rar:'normal',cost:3,hp:18,sp:['slow','drone']},
            {id:'bmp2',n:'BMP-2',nat:'ussr',tp:'lt',rar:'normal',cost:3,hp:20,sp:['slow','drone']},
            {id:'bmp2m',n:'BMP-2M',nat:'ussr',tp:'lt',rar:'elite',cost:7,hp:23,sp:['slow','drone']},
            {id:'bmp3',n:'BMP-3',nat:'ussr',tp:'lt',rar:'elite',cost:7,hp:25,sp:['slow','drone']},
            {id:'bmd4',n:'BMD-4M',nat:'ussr',tp:'lt',rar:'elite',cost:6,hp:21,sp:['wheel3','drone']},
            {id:'btr82a',n:'BTR-82A',nat:'ussr',tp:'lt',rar:'normal',cost:3,hp:17,sp:['wheel3','drone']},
            {id:'msta',n:'2S19 Msta-S',nat:'ussr',tp:'spg',rar:'normal',cost:9,hp:20,sp:['rd4']},
            {id:'akatsiya',n:'2S3 Akatsiya',nat:'ussr',tp:'spg',rar:'normal',cost:7,hp:18},
            {id:'tung',n:'2S6 通古斯卡',nat:'ussr',tp:'aa',rar:'elite',cost:9,hp:20,aa:12},
            {id:'pantsir',n:'Pantsir-S1',nat:'ussr',tp:'aa',rar:'ace',cost:13,hp:23,aa:16},
            {id:'su25',n:'Su-25',nat:'ussr',tp:'plane',rar:'elite',cost:9,hp:30,pdmg:10,bdmg:50},
            {id:'su25t',n:'Su-25T',nat:'ussr',tp:'plane',rar:'ace',cost:13,hp:28,pdmg:15,bdmg:55},
            {id:'su34',n:'Su-34',nat:'ussr',tp:'plane',rar:'ace',cost:16,hp:30,pdmg:20,bdmg:60},
            {id:'mig29',n:'MiG-29',nat:'ussr',tp:'plane',rar:'elite',cost:12,hp:24,pdmg:8,bdmg:35},

            // 美国
            {id:'m48a2',n:'M48A2C',nat:'us',tp:'mbt',rar:'normal',cost:6,hp:34},
            {id:'m60a1',n:'M60A1',nat:'us',tp:'mbt',rar:'normal',cost:7,hp:36},
            {id:'m60a3',n:'M60A3',nat:'us',tp:'mbt',rar:'normal',cost:8,hp:38},
            {id:'m1ip',n:'M1 IP',nat:'us',tp:'mbt',rar:'normal',cost:10,hp:41},
            {id:'m1',n:'M1 Abrams',nat:'us',tp:'mbt',rar:'normal',cost:11,hp:44},
            {id:'m1a1',n:'M1A1',nat:'us',tp:'mbt',rar:'elite',cost:13,hp:46},
            {id:'m1a1ha',n:'M1A1 HA',nat:'us',tp:'mbt',rar:'elite',cost:15,hp:49},
            {id:'m1a2',n:'M1A2',nat:'us',tp:'mbt',rar:'elite',cost:16,hp:51},
            {id:'sep2',n:'M1A2 SEP v2',nat:'us',tp:'mbt',rar:'ace',cost:18,hp:53},
            {id:'sep3',n:'M1A2 SEP v3·Trophy',nat:'us',tp:'mbt',rar:'ace',cost:20,hp:55},
            {id:'bradley',n:'M2 Bradley',nat:'us',tp:'lt',rar:'normal',cost:5,hp:22,sp:['slow','drone']},
            {id:'bradleya4',n:'Bradley A4',nat:'us',tp:'lt',rar:'elite',cost:7,hp:24,sp:['slow','drone']},
            {id:'m1128',n:'M1128 MGS',nat:'us',tp:'lt',rar:'elite',cost:7,hp:21,sp:['wheel3','rd4']},
            {id:'m109',n:'M109',nat:'us',tp:'spg',rar:'normal',cost:8,hp:19,sp:['rd4']},
            {id:'m109a7',n:'M109A7 Paladin',nat:'us',tp:'spg',rar:'elite',cost:10,hp:21,sp:['rd4']},
            {id:'m163',n:'M163 Vulcan',nat:'us',tp:'aa',rar:'normal',cost:5,hp:18,aa:10},
            {id:'avenger',n:'Avenger',nat:'us',tp:'aa',rar:'elite',cost:8,hp:19,aa:14},
            {id:'a10',n:'A-10A',nat:'us',tp:'plane',rar:'elite',cost:9,hp:30,pdmg:12,bdmg:50},
            {id:'a10c',n:'A-10C',nat:'us',tp:'plane',rar:'ace',cost:13,hp:30,pdmg:16,bdmg:58},
            {id:'f16c',n:'F-16C',nat:'us',tp:'plane',rar:'elite',cost:12,hp:25,pdmg:12,bdmg:45},
            {id:'f15e',n:'F-15E Strike Eagle',nat:'us',tp:'plane',rar:'ace',cost:16,hp:26,pdmg:20,bdmg:60}
            ,{id:'t34_85',n:'T-34-85',nat:'ussr',tp:'mbt',rar:'normal',cost:4,hp:30}
            ,{id:'is2',n:'IS-2',nat:'ussr',tp:'mbt',rar:'normal',cost:6,hp:34}
            ,{id:'is3',n:'IS-3',nat:'ussr',tp:'mbt',rar:'normal',cost:7,hp:36}
            ,{id:'t54_49',n:'T-54 (1949)',nat:'ussr',tp:'mbt',rar:'normal',cost:8,hp:38}
            ,{id:'t54_51',n:'T-54 (1951)',nat:'ussr',tp:'mbt',rar:'normal',cost:9,hp:40}
            ,{id:'t55am1',n:'T-55AM-1',nat:'ussr',tp:'mbt',rar:'elite',cost:11,hp:43}
            ,{id:'t72av',n:'T-72AV',nat:'ussr',tp:'mbt',rar:'elite',cost:12,hp:44}
            ,{id:'t80ud',n:'T-80UD',nat:'ussr',tp:'mbt',rar:'elite',cost:15,hp:49}
            ,{id:'t90a2006',n:'T-90A (2006)',nat:'ussr',tp:'mbt',rar:'elite',cost:16,hp:50}
            ,{id:'sprut2s25',n:'2S25 Sprut-SD',nat:'ussr',tp:'lt',rar:'elite',cost:9,hp:22,sp:['wheel3','drone']}
            ,{id:'gvozdika2s1',n:'2S1 Gvozdika',nat:'ussr',tp:'spg',rar:'normal',cost:6,hp:18}
            ,{id:'bm21',n:'BM-21 Grad',nat:'ussr',tp:'spg',rar:'elite',cost:8,hp:17}
            ,{id:'shilka',n:'ZSU-23-4 Shilka',nat:'ussr',tp:'aa',rar:'normal',cost:5,hp:18,aa:10}
            ,{id:'strela10',n:'9K35 Strela-10',nat:'ussr',tp:'aa',rar:'elite',cost:7,hp:19,aa:13}
            ,{id:'su17',n:'Su-17M2',nat:'ussr',tp:'plane',rar:'elite',cost:9,hp:25,pdmg:12,bdmg:45}
            ,{id:'su27',n:'Su-27',nat:'ussr',tp:'plane',rar:'ace',cost:16,hp:25,pdmg:15,bdmg:50}
            ,{id:'mig23mld',n:'MiG-23MLD',nat:'ussr',tp:'plane',rar:'elite',cost:13,hp:24,pdmg:11,bdmg:43}
            ,{id:'m4a3e2',n:'M4A3E2 Jumbo',nat:'us',tp:'mbt',rar:'normal',cost:5,hp:34}
            ,{id:'m26',n:'M26 Pershing',nat:'us',tp:'mbt',rar:'normal',cost:6,hp:34}
            ,{id:'t32',n:'T32',nat:'us',tp:'mbt',rar:'normal',cost:7,hp:36}
            ,{id:'m47',n:'M47 Patton II',nat:'us',tp:'mbt',rar:'normal',cost:8,hp:38}
            ,{id:'m60a2',n:'M60A2 Starship',nat:'us',tp:'mbt',rar:'elite',cost:10,hp:39}
            ,{id:'m1a1hc',n:'M1A1 HC',nat:'us',tp:'mbt',rar:'elite',cost:15,hp:50}
            ,{id:'m1a1click',n:'M1A1 Click-Bait',nat:'us',tp:'mbt',rar:'ace',cost:17,hp:52}
            ,{id:'t92',n:'T92',nat:'us',tp:'lt',rar:'normal',cost:5,hp:20,sp:['wheel3','drone']}
            ,{id:'m551',n:'M551 Sheridan',nat:'us',tp:'lt',rar:'elite',cost:7,hp:21,sp:['drone']}
            ,{id:'m3a3',n:'M3A3 Bradley',nat:'us',tp:'lt',rar:'elite',cost:8,hp:24,sp:['slow','drone']}
            ,{id:'lav_ad',n:'LAV-AD',nat:'us',tp:'aa',rar:'elite',cost:8,hp:19,aa:13}
            ,{id:'m247',n:'M247 Sergeant York',nat:'us',tp:'aa',rar:'elite',cost:7,hp:20,aa:12}
            ,{id:'m901',n:'M901 ITV',nat:'us',tp:'lt',rar:'elite',cost:7,hp:18,sp:['drone']}
            ,{id:'m109a1',n:'M109A1',nat:'us',tp:'spg',rar:'normal',cost:7,hp:19,sp:['rd4']}
            ,{id:'mlrs',n:'M270 MLRS',nat:'us',tp:'spg',rar:'ace',cost:12,hp:20}
            ,{id:'xm800t',n:'XM800T',nat:'us',tp:'lt',rar:'elite',cost:5,hp:16,sp:['wheel3','drone']}
            ,{id:'f84',n:'F-84 Thunderjet',nat:'us',tp:'plane',rar:'normal',cost:7,hp:23,pdmg:10,bdmg:40}
            ,{id:'f86f2',n:'F-86F-2 Sabre',nat:'us',tp:'plane',rar:'elite',cost:9,hp:23,pdmg:10,bdmg:42}
            ,{id:'f4e',n:'F-4E Phantom II',nat:'us',tp:'plane',rar:'elite',cost:12,hp:25,pdmg:14,bdmg:50}
            ,{id:'f5e',n:'F-5E',nat:'us',tp:'plane',rar:'elite',cost:11,hp:24,pdmg:12,bdmg:46}
       
            ,{id:'kv1',n:'KV-1',nat:'ussr',tp:'mbt',rar:'normal',cost:4,hp:32}
            ,{id:'kv2',n:'KV-2',nat:'ussr',tp:'mbt',rar:'normal',cost:5,hp:31}
            ,{id:'su85',n:'SU-85',nat:'ussr',tp:'spg',rar:'normal',cost:5,hp:24}
            ,{id:'su100',n:'SU-100',nat:'ussr',tp:'spg',rar:'normal',cost:6,hp:25}
            ,{id:'isu152',n:'ISU-152',nat:'ussr',tp:'spg',rar:'normal',cost:6,hp:27}
            ,{id:'t34_57',n:'T-34-57',nat:'ussr',tp:'mbt',rar:'normal',cost:4,hp:29}
            ,{id:'t44',n:'T-44',nat:'ussr',tp:'mbt',rar:'normal',cost:7,hp:35}
            ,{id:'t10m',n:'T-10M',nat:'ussr',tp:'mbt',rar:'elite',cost:10,hp:40}
            ,{id:'zsu57',n:'ZSU-57-2',nat:'ussr',tp:'aa',rar:'normal',cost:5,hp:18,aa:11}
            ,{id:'il10',n:'Il-10',nat:'ussr',tp:'plane',rar:'normal',cost:7,hp:25,pdmg:10,bdmg:42}
            ,{id:'mig15bis',n:'MiG-15bis',nat:'ussr',tp:'plane',rar:'normal',cost:8,hp:23,pdmg:8,bdmg:38}
            ,{id:'mig17',n:'MiG-17',nat:'ussr',tp:'plane',rar:'elite',cost:9,hp:24,pdmg:10,bdmg:42}
            ,{id:'bmp1',n:'BMP-1',nat:'ussr',tp:'lt',rar:'normal',cost:3,hp:19,sp:['slow','drone']}
            ,{id:'zsu37',n:'ZSU-37',nat:'ussr',tp:'aa',rar:'normal',cost:4,hp:17,aa:9}
            ,{id:'t62',n:'T-62',nat:'ussr',tp:'mbt',rar:'normal',cost:8,hp:39}
            ,{id:'m4a1',n:'M4A1 Sherman',nat:'us',tp:'mbt',rar:'normal',cost:4,hp:30}
            ,{id:'m4a3',n:'M4A3 Sherman',nat:'us',tp:'mbt',rar:'normal',cost:5,hp:31}
            ,{id:'m6a1',n:'M6A1',nat:'us',tp:'mbt',rar:'normal',cost:5,hp:32}
            ,{id:'m36',n:'M36 GMC',nat:'us',tp:'spg',rar:'normal',cost:5,hp:23}
            ,{id:'m41',n:'M41A1 Walker Bulldog',nat:'us',tp:'lt',rar:'normal',cost:6,hp:22,sp:['wheel3','drone']}
            ,{id:'m46',n:'M46 Patton',nat:'us',tp:'mbt',rar:'normal',cost:7,hp:35}
            ,{id:'m103',n:'M103',nat:'us',tp:'mbt',rar:'elite',cost:10,hp:40}
            ,{id:'m42',n:'M42 Duster',nat:'us',tp:'aa',rar:'normal',cost:4,hp:17,aa:9}
            ,{id:'m19',n:'M19A1',nat:'us',tp:'aa',rar:'normal',cost:4,hp:17,aa:9}
            ,{id:'f80',n:'F-80C',nat:'us',tp:'plane',rar:'normal',cost:7,hp:23,pdmg:9,bdmg:38}
            ,{id:'f9f',n:'F9F-2 Panther',nat:'us',tp:'plane',rar:'normal',cost:8,hp:24,pdmg:10,bdmg:40}
            ,{id:'f100',n:'F-100D',nat:'us',tp:'plane',rar:'elite',cost:10,hp:25,pdmg:12,bdmg:45}
            ,{id:'m48a1',n:'M48A1',nat:'us',tp:'mbt',rar:'normal',cost:7,hp:35}
            ,{id:'m60',n:'M60',nat:'us',tp:'mbt',rar:'normal',cost:8,hp:38}
            ,{id:'m551a1',n:'M551A1 Sheridan',nat:'us',tp:'lt',rar:'elite',cost:7,hp:21,sp:['drone']}
            ,{id:'m109g',n:'M109G',nat:'us',tp:'spg',rar:'normal',cost:7,hp:19,sp:['rd4']}
            ,{id:'f4c',n:'F-4C Phantom II',nat:'us',tp:'plane',rar:'elite',cost:11,hp:25,pdmg:14,bdmg:48}
            ,{id:'f8e',n:'F-8E Crusader',nat:'us',tp:'plane',rar:'elite',cost:9,hp:24,pdmg:11,bdmg:42},
            // ===== 德国新增 =====
            {id:'panzer4h',n:'Panzer IV H',nat:'ger',tp:'mbt',rar:'normal',cost:4,hp:25,era:'early',service:'1943–1945',config:'75mm KwK40 L/48'},
            {id:'pantherd',n:'Panther D',nat:'ger',tp:'mbt',rar:'normal',cost:5,hp:30,era:'early',service:'1943–1945',config:'75mm KwK42 L/70'},
            {id:'panthera',n:'Panther A',nat:'ger',tp:'mbt',rar:'normal',cost:5,hp:31,era:'early',service:'1943–1945',config:'75mm KwK42 L/70'},
            {id:'tiger2h',n:'Tiger II (H)',nat:'ger',tp:'mbt',rar:'elite',cost:8,hp:40,era:'early',service:'1944–1945',config:'88mm KwK43 L/71'},
            {id:'jagdpanther',n:'Jagdpanther',nat:'ger',tp:'spg',rar:'normal',cost:6,hp:32,era:'early',service:'1944–1945',config:'88mm Pak43/3'},
            {id:'jpz38t',n:'Jagdpanzer 38(t)',nat:'ger',tp:'spg',rar:'normal',cost:4,hp:24,era:'early',service:'1944–1945',config:'75mm Pak39 L/48'},
            {id:'m41g',n:'leKPz M41',nat:'ger',tp:'lt',rar:'normal',cost:4,hp:22,era:'mid',service:'1956–1969',config:'76mm M32'},
            {id:'m47g',n:'M47 Patton (德国)',nat:'ger',tp:'mbt',rar:'normal',cost:5,hp:31,era:'mid',service:'1956–1967',config:'90mm M36'},
            {id:'m48a2cg',n:'M48A2 C Patton',nat:'ger',tp:'mbt',rar:'normal',cost:6,hp:34,era:'mid',service:'1960s–1990s',config:'90mm M41 + M17C测距仪'},
            {id:'leopard1g',n:'Leopard I',nat:'ger',tp:'mbt',rar:'elite',cost:7,hp:29,era:'mid',service:'1965–',config:'105mm L7A1'},
            {id:'mardera1',n:'Marder A1-',nat:'ger',tp:'lt',rar:'normal',cost:4,hp:18,era:'late',service:'1971–',config:'20mm Rh202 + MILAN'},
            {id:'gepardg',n:'Gepard',nat:'ger',tp:'aa',rar:'elite',cost:7,hp:20,aa:12,era:'late',service:'1973–',config:'双35mm + 搜索/跟踪雷达'},
            {id:'leo1a1a1g',n:'Leopard A1A1',nat:'ger',tp:'mbt',rar:'elite',cost:8,hp:31,era:'late',service:'1970s–',config:'105mm L7A3 + 双向稳定'},
            {id:'tamg',n:'TAM',nat:'ger',tp:'lt',rar:'late',cost:8,hp:25,era:'late',service:'1979–',config:'105mm L7A2'},
            {id:'kpz70g',n:'KPz-70',nat:'ger',tp:'mbt',rar:'elite',cost:10,hp:38,era:'late',service:'试验型/未量产',config:'152mm XM150E5 + 炮射导弹'},
            {id:'leopard2k',n:'Leopard 2K',nat:'ger',tp:'mbt',rar:'elite',cost:10,hp:40,era:'late',service:'原型/1970s',config:'120mm Rh-120'},
            {id:'leopard2a4g',n:'Leopard 2A4',nat:'ger',tp:'mbt',rar:'ace',cost:13,hp:47,era:'modern',service:'1985–',config:'120mm Rh-120 + 火控'},
            {id:'gepard1a2',n:'Gepard 1A2',nat:'ger',tp:'aa',rar:'elite',cost:8,hp:21,aa:14,era:'modern',service:'1980s–',config:'双35mm + 改进雷达'},
            {id:'f84f_g',n:'F-84F',nat:'ger',tp:'plane',rar:'normal',cost:5,hp:22,pdmg:8,bdmg:38,era:'mid',service:'1957–1970',config:'12.7mm机枪/火箭/炸弹'},
            {id:'mig21mf_g',n:'MiG-21MF',nat:'ger',tp:'plane',rar:'elite',cost:8,hp:23,pdmg:9,bdmg:40,era:'late',service:'1970s–1990s',config:'23mm + R-3S'},
            {id:'f4f_g',n:'F-4F Phantom II',nat:'ger',tp:'plane',rar:'elite',cost:10,hp:25,pdmg:11,bdmg:48,era:'late',service:'1973–2013',config:'20mm M61 + AIM-9'},
            {id:'tornado_g',n:'Tornado IDS',nat:'ger',tp:'plane',rar:'ace',cost:13,hp:26,pdmg:18,bdmg:60,era:'modern',service:'1980–',config:'27mm + 精确制导弹药'},

            // ===== 中国新增 =====
            {id:'t3485gai',n:'T-34-85（中系）',nat:'chn',tp:'mbt',rar:'normal',cost:4,hp:25,era:'early',service:'1950s–',config:'85mm ZiS-S-53系火炮'},
            {id:'is2cn',n:'IS-2（中系）',nat:'chn',tp:'mbt',rar:'normal',cost:6,hp:35,era:'early',service:'1950s–',config:'122mm D-25T'},
            {id:'su100cn',n:'SU-100（中系）',nat:'chn',tp:'spg',rar:'normal',cost:5,hp:28,era:'early',service:'1950s–',config:'100mm D-10S'},
            {id:'pt76cn',n:'PT-76（中系）',nat:'chn',tp:'lt',rar:'normal',cost:4,hp:20,era:'early',service:'1950s–',config:'76mm D-56TS'},
            {id:'type59cn',n:'Type 59',nat:'chn',tp:'mbt',rar:'normal',cost:6,hp:34,era:'mid',service:'1958–21世纪初',config:'100mm Type 59 + 单向稳定'},
            {id:'type62cn',n:'Type 62',nat:'chn',tp:'lt',rar:'normal',cost:4,hp:22,era:'mid',service:'1963–',config:'85mm Type 62'},
            {id:'type63cn',n:'Type 63',nat:'chn',tp:'lt',rar:'normal',cost:4,hp:21,era:'mid',service:'1960s–',config:'85mm炮/两栖'},
            {id:'type69cn',n:'Type 69',nat:'chn',tp:'mbt',rar:'normal',cost:6,hp:34,era:'late',service:'1970s–',config:'100mm + 双向稳定 + 激光测距'},
            {id:'type69iia',n:'Type 69-IIA',nat:'chn',tp:'mbt',rar:'normal',cost:6,hp:34,era:'late',service:'1980s–',config:'100mm线膛炮'},
            {id:'ztz59d1cn',n:'ZTZ59D1',nat:'chn',tp:'mbt',rar:'elite',cost:7,hp:36,era:'late',service:'1990s升级',config:'105mm + 复合/爆反改装'},
            {id:'ztz88bcn',n:'ZTZ88B',nat:'chn',tp:'mbt',rar:'elite',cost:8,hp:38,era:'late',service:'1990s',config:'105mm 88B-105T + 双向稳定 + 激光测距'},
            {id:'ztz88acn',n:'ZTZ88A',nat:'chn',tp:'mbt',rar:'elite',cost:8,hp:39,era:'late',service:'1990s–',config:'105mm长身管 + 改进火控'},
            {id:'ptz89cn',n:'PTZ89',nat:'chn',tp:'spg',rar:'elite',cost:8,hp:27,era:'late',service:'1980s–',config:'120mm反坦克炮'},
            {id:'ztz96cn',n:'ZTZ96',nat:'chn',tp:'mbt',rar:'elite',cost:10,hp:42,era:'modern',service:'1990s–',config:'125mm + 自动装弹 + 激光测距'},
            {id:'ztz96acn',n:'ZTZ96A',nat:'chn',tp:'mbt',rar:'elite',cost:11,hp:45,era:'modern',service:'2000s–',config:'125mm + 爆反/复合装甲'},
            {id:'ztz99cn',n:'ZTZ99',nat:'chn',tp:'mbt',rar:'elite',cost:13,hp:48,era:'modern',service:'2000s–',config:'125mm + 自动装弹 + ERA'},
            {id:'zbd04a_cn',n:'ZBD04A',nat:'chn',tp:'lt',rar:'elite',cost:8,hp:27,era:'modern',service:'2010s–',config:'100mm炮射导弹 + 30mm机炮'},
            {id:'pgz09cn',n:'PGZ09',nat:'chn',tp:'aa',rar:'elite',cost:8,hp:22,aa:14,era:'modern',service:'2000s–',config:'双35mm + 火控雷达'},
            {id:'j6acn',n:'J-6A',nat:'chn',tp:'plane',rar:'normal',cost:6,hp:22,pdmg:9,bdmg:38,era:'late',service:'1960s–1990s',config:'30mm机炮 + 火箭/炸弹'},
            {id:'q5cn',n:'Q-5',nat:'chn',tp:'plane',rar:'elite',cost:8,hp:23,pdmg:12,bdmg:48,era:'late',service:'1969–',config:'23mm机炮 + 对地武器'},
            {id:'j7ecn',n:'J-7E',nat:'chn',tp:'plane',rar:'elite',cost:9,hp:24,pdmg:10,bdmg:44,era:'modern',service:'1990s–',config:'30mm + PL-5系列'},
            {id:'j8fcn',n:'J-8F',nat:'chn',tp:'plane',rar:'elite',cost:10,hp:25,pdmg:11,bdmg:48,era:'modern',service:'2000s–',config:'23mm + PL-5E'},
            {id:'j10ccn',n:'J-10C',nat:'chn',tp:'plane',rar:'ace',cost:14,hp:27,pdmg:14,bdmg:58,era:'modern',service:'2018–',config:'23mm + PL-8/PL-12'},

        ];

        const ERA_INFO = {
            early: { label:'早期 · 二战末期/早期冷战', order:1 },
            mid: { label:'中期 · 冷战中期', order:2 },
            late: { label:'后期 · 冷战后期', order:3 },
            modern: { label:'现代 · 90年代后', order:4 }
        };
        const ROOM_INFO = {
            early:  { label:'早期房 · 1944–1955', eras:['early'] },
            mid:    { label:'中期房 · 1956–1969', eras:['early','mid'] },
            late:   { label:'后期房 · 1970–1989', eras:['mid','late'] },
            modern: { label:'现代房 · 1990至今', eras:['late','modern'] }
        };
        function cardAllowedInRoom(c, room) {
            return !!ROOM_INFO[room] && ROOM_INFO[room].eras.includes(cardEra(c));
        }
        const ERA_BY_ID = {
            t34_85:'early', is2:'early', is3:'early', m4a3e2:'early', m26:'early',
            t54_49:'early', t54_51:'early', m47:'mid', t92:'mid',
            t62m1:'mid', t72a:'late', t72b:'late', t72b89:'late', t72b3:'modern',
            t55am1:'mid', t72av:'late', t80b:'late', t80bv:'late', t80u:'late', t80ud:'late', t80bvm:'modern',
            t90a:'late', t90a2006:'modern', t90m:'modern', sprut2s25:'late',
            bmp1am:'mid', bmp2:'late', bmp2m:'modern', bmp3:'late', bmd4:'modern', btr82a:'modern', m551:'mid', m3a3:'modern', m901:'late', xm800t:'mid',
            m48a2:'mid', m60a1:'mid', m60a3:'late', m60a2:'late', m1ip:'late', m1:'late', m1a1:'late', m1a1ha:'late', m1a2:'modern', sep2:'modern', sep3:'modern', m1a1hc:'modern', m1a1click:'modern',
            m109:'late', m109a1:'late', m109a7:'modern', msta:'late', akatsiya:'late', gvozdika2s1:'late', bm21:'late', mlrs:'modern',
            m163:'late', m247:'late', avenger:'modern', lav_ad:'modern', tung:'late', pantsir:'modern', shilka:'mid', strela10:'late',
            su17:'late', su25:'late', su25t:'modern', su27:'late', mig23mld:'late', mig29:'late', su34:'modern',
            f84:'early', f86f2:'mid', f4e:'late', f5e:'late', a10:'late', a10c:'modern', f16c:'modern', f15e:'modern',
            bradley:'late', bradleya4:'modern', m1128:'modern',
            kv1:'early', kv2:'early', su85:'early', su100:'early', isu152:'early', t34_57:'early', t44:'early', t10m:'mid', zsu57:'mid', il10:'early', mig15bis:'early', mig17:'mid', bmp1:'mid', zsu37:'early', t62:'mid',
            m4a1:'early', m4a3:'early', m6a1:'early', m36:'early', m41:'mid', m46:'early', m103:'mid', m42:'early', m19:'early', f80:'early', f9f:'mid', f100:'mid', m48a1:'early', m60:'mid', m551a1:'mid', m109g:'mid', f4c:'late', f8e:'mid'
        };
        function cardEra(c){ return c.era || ERA_BY_ID[c.id] || 'late'; }

        const TREE_EXPANSION = [
            {id:'pz35t', n:'Pz.35(t)', tp:'lt', era:'early', weapon:'37mm KwK 34(t)', nat:'ger'},
            {id:'pz38ta', n:'Pz.38(t) A', tp:'lt', era:'early', weapon:'37mm KwK 38(t)', nat:'ger'},
            {id:'pz38tf', n:'Pz.38(t) F', tp:'lt', era:'early', weapon:'37mm KwK 38(t)', nat:'ger'},
            {id:'pz38tna', n:'Pz.38(t) n.A.', tp:'lt', era:'early', weapon:'37mm KwK 38(t)', nat:'ger'},
            {id:'pz2c', n:'Pz.II C', tp:'lt', era:'early', weapon:'20mm KwK 30', nat:'ger'},
            {id:'pz2f', n:'Pz.II F', tp:'lt', era:'early', weapon:'20mm KwK 30', nat:'ger'},
            {id:'pz3b', n:'Pz.III B', tp:'mbt', era:'early', weapon:'37mm KwK 36', nat:'ger'},
            {id:'pz3e', n:'Pz.III E', tp:'mbt', era:'early', weapon:'37mm KwK 36', nat:'ger'},
            {id:'pz3f', n:'Pz.III F', tp:'mbt', era:'early', weapon:'37mm KwK 36', nat:'ger'},
            {id:'pz3j', n:'Pz.III J', tp:'mbt', era:'early', weapon:'50mm KwK 38 L/42', nat:'ger'},
            {id:'pz3j1', n:'Pz.III J1', tp:'mbt', era:'early', weapon:'50mm KwK 39 L/60', nat:'ger'},
            {id:'pz3l', n:'Pz.III L', tp:'mbt', era:'early', weapon:'50mm KwK 39 L/60', nat:'ger'},
            {id:'pz3m', n:'Pz.III M', tp:'mbt', era:'early', weapon:'50mm KwK 39 L/60', nat:'ger'},
            {id:'pz3n', n:'Pz.III N', tp:'mbt', era:'early', weapon:'75mm KwK 37', nat:'ger'},
            {id:'pz4c', n:'Pz.IV C', tp:'mbt', era:'early', weapon:'75mm KwK 37', nat:'ger'},
            {id:'pz4e', n:'Pz.IV E', tp:'mbt', era:'early', weapon:'75mm KwK 37', nat:'ger'},
            {id:'pz4f1', n:'Pz.IV F1', tp:'mbt', era:'early', weapon:'75mm KwK 37', nat:'ger'},
            {id:'pz4f2', n:'Pz.IV F2', tp:'mbt', era:'early', weapon:'75mm KwK 40 L/43', nat:'ger'},
            {id:'pz4g', n:'Pz.IV G', tp:'mbt', era:'early', weapon:'75mm KwK 40 L/43', nat:'ger'},
            {id:'pz4j', n:'Pz.IV J', tp:'mbt', era:'early', weapon:'75mm KwK 40 L/48', nat:'ger'},
            {id:'vk3002m', n:'VK 3002 (M)', tp:'mbt', era:'early', weapon:'75mm KwK 42 L/70', nat:'ger'},
            {id:'pantherf', n:'Panther F', tp:'mbt', era:'early', weapon:'75mm KwK 42 L/70', nat:'ger'},
            {id:'tigerh1', n:'Tiger H1', tp:'mbt', era:'early', weapon:'88mm KwK 36 L/56', nat:'ger'},
            {id:'tiggere', n:'Tiger E', tp:'mbt', era:'early', weapon:'88mm KwK 36 L/56', nat:'ger'},
            {id:'tiger2p', n:'Tiger II (P)', tp:'mbt', era:'early', weapon:'88mm KwK 43 L/71', nat:'ger'},
            {id:'stug3a', n:'StuG III A', tp:'spg', era:'early', weapon:'75mm StuK 37', nat:'ger'},
            {id:'stug3f', n:'StuG III F', tp:'spg', era:'early', weapon:'75mm StuK 40 L/43', nat:'ger'},
            {id:'stug3g', n:'StuG III G', tp:'spg', era:'early', weapon:'75mm StuK 40 L/48', nat:'ger'},
            {id:'stuh42', n:'StuH 42 G', tp:'spg', era:'early', weapon:'105mm StuH 42', nat:'ger'},
            {id:'jpz4', n:'Jagdpanzer IV', tp:'spg', era:'early', weapon:'75mm Pak 39 L/48', nat:'ger'},
            {id:'jpz38', n:'Jagdpanzer 38(t)', tp:'spg', era:'early', weapon:'75mm Pak 39 L/48', nat:'ger'},
            {id:'pz4_70v', n:'Panzer IV/70(V)', tp:'spg', era:'early', weapon:'75mm Pak 42 L/70', nat:'ger'},
            {id:'jagdpantherg1', n:'Jagdpanther G1', tp:'spg', era:'early', weapon:'88mm Pak 43/3 L/71', nat:'ger'},
            {id:'ferdinand', n:'Ferdinand', tp:'spg', era:'early', weapon:'88mm Pak 43/2', nat:'ger'},
            {id:'jagdtiger', n:'Jagdtiger', tp:'spg', era:'early', weapon:'128mm Pak 44 L/55', nat:'ger'},
            {id:'dickermax', n:'Dicker Max', tp:'spg', era:'early', weapon:'105mm sK 18', nat:'ger'},
            {id:'sturere', n:'Sturer Emil', tp:'spg', era:'early', weapon:'128mm K 40', nat:'ger'},
            {id:'nashorn', n:'Nashorn', tp:'spg', era:'early', weapon:'88mm Pak 43', nat:'ger'},
            {id:'waffentrager', n:'Waffenträger', tp:'spg', era:'early', weapon:'88mm Pak 43', nat:'ger'},
            {id:'flakpz1', n:'Flakpanzer I', tp:'aa', era:'early', weapon:'20mm FlaK 38', nat:'ger'},
            {id:'flakpz38', n:'Flakpanzer 38', tp:'aa', era:'early', weapon:'20mm FlaK 38', nat:'ger'},
            {id:'sdkfz222', n:'Sd.Kfz.222', tp:'aa', era:'early', weapon:'20mm KwK 30', nat:'ger'},
            {id:'sdkfz62', n:'Sd.Kfz.6/2', tp:'aa', era:'early', weapon:'37mm FlaK 36', nat:'ger'},
            {id:'sdkfz25121', n:'Sd.Kfz.251/21', tp:'aa', era:'early', weapon:'20mm Flakdrilling', nat:'ger'},
            {id:'wirbelwind', n:'Wirbelwind', tp:'aa', era:'early', weapon:'4×20mm FlaK 38', nat:'ger'},
            {id:'ostwind', n:'Ostwind', tp:'aa', era:'early', weapon:'37mm FlaK 43', nat:'ger'},
            {id:'ostwind2', n:'Ostwind II', tp:'aa', era:'early', weapon:'2×37mm FlaK 43', nat:'ger'},
            {id:'kugelblitz', n:'Kugelblitz', tp:'aa', era:'early', weapon:'2×30mm MK 103', nat:'ger'},
            {id:'m41g2', n:'M41 Walker Bulldog (德国)', tp:'lt', era:'mid', weapon:'76mm M32K1', nat:'ger'},
            {id:'m47g2', n:'M47 (德国)', tp:'mbt', era:'mid', weapon:'90mm M36', nat:'ger'},
            {id:'m48a2c2', n:'M48A2 C', tp:'mbt', era:'mid', weapon:'90mm M41 + M17C测距仪', nat:'ger'},
            {id:'leopard1', n:'Leopard 1', tp:'mbt', era:'mid', weapon:'105mm L7A1', nat:'ger'},
            {id:'rakjpz2', n:'RakJPz 2', tp:'atgm', era:'late', weapon:'90mm + SS.11 ATGM', nat:'ger'},
            {id:'begleit57', n:'Begleitpanzer 57', tp:'lt', era:'late', weapon:'57mm Bofors + TOW', nat:'ger'},
            {id:'marder1a3', n:'Marder 1A3', tp:'lt', era:'late', weapon:'20mm Rh202 + Milan', nat:'ger'},
            {id:'gepard', n:'Gepard', tp:'aa', era:'late', weapon:'双35mm Oerlikon + 雷达', nat:'ger'},
            {id:'leoa1a1', n:'Leopard A1A1', tp:'mbt', era:'late', weapon:'105mm L7A3 + 双向稳定', nat:'ger'},
            {id:'tam', n:'TAM', tp:'lt', era:'late', weapon:'105mm L7A2', nat:'ger'},
            {id:'kpz70', n:'KPz-70', tp:'mbt', era:'late', weapon:'152mm XM150E5 + MGM-51', nat:'ger'},
            {id:'leo2k', n:'Leopard 2K', tp:'mbt', era:'late', weapon:'120mm Rh-120', nat:'ger'},
            {id:'radkampf', n:'Radkampfwagen 90', tp:'lt', era:'late', weapon:'105mm L7A2', nat:'ger'},
            {id:'flarakp1', n:'FlaRakPz 1', tp:'aa', era:'late', weapon:'Roland 1导弹', nat:'ger'},
            {id:'leopard2a4', n:'Leopard 2A4', tp:'mbt', era:'modern', weapon:'120mm Rh-120 L/44', nat:'ger'},
            {id:'wiesel1a2', n:'Wiesel 1 TOW', tp:'atgm', era:'modern', weapon:'TOW ATGM', nat:'ger'},
            {id:'wiesel1mk', n:'Wiesel 1 MK20', tp:'lt', era:'modern', weapon:'20mm MK20', nat:'ger'},
            {id:'gepard1a2x', n:'Gepard 1A2', tp:'aa', era:'modern', weapon:'双35mm + 搜索/跟踪雷达', nat:'ger'},
            {id:'leopard2a5', n:'Leopard 2A5', tp:'mbt', era:'modern', weapon:'120mm Rh-120 L/44 + 楔形装甲', nat:'ger'},
            {id:'leopard2a6', n:'Leopard 2A6', tp:'mbt', era:'modern', weapon:'120mm Rh-120 L/55', nat:'ger'},
            {id:'leopard2pl', n:'Leopard 2PL', tp:'mbt', era:'modern', weapon:'120mm Rh-120 L/55 + 改进火控', nat:'ger'},
            {id:'puma', n:'Puma', tp:'lt', era:'modern', weapon:'30mm MK30-2 + MELLS', nat:'ger'},
            {id:'begleit57a', n:'Begleitpanzer 57', tp:'lt', era:'late', weapon:'57mm + TOW', nat:'ger'},
            {id:'object211', n:'Object 211', tp:'lt', era:'mid', weapon:'76mm D-56TS', nat:'chn'},
            {id:'type63', n:'Type 63', tp:'lt', era:'mid', weapon:'85mm Type 62 + 两栖', nat:'chn'},
            {id:'type62', n:'Type 62', tp:'lt', era:'mid', weapon:'85mm Type 62', nat:'chn'},
            {id:'zts63', n:'ZTS63', tp:'lt', era:'late', weapon:'105mm线膛炮', nat:'chn'},
            {id:'zbd86', n:'ZBD86', tp:'lt', era:'late', weapon:'73mm炮 + HJ-73 ATGM', nat:'chn'},
            {id:'t341943cn', n:'T-34 (1943)', tp:'mbt', era:'early', weapon:'76mm F-34', nat:'chn'},
            {id:'t3485s53', n:'T-34-85 (S-53)', tp:'mbt', era:'early', weapon:'85mm ZiS-S-53', nat:'chn'},
            {id:'is2_1944cn', n:'IS-2 (1944)', tp:'mbt', era:'early', weapon:'122mm D-25T', nat:'chn'},
            {id:'type59', n:'Type 59', tp:'mbt', era:'mid', weapon:'100mm Type 59 + 稳定器', nat:'chn'},
            {id:'type69', n:'Type 69', tp:'mbt', era:'late', weapon:'100mm Type 69 + 激光测距', nat:'chn'},
            {id:'ztz59d1', n:'ZTZ59D1', tp:'mbt', era:'late', weapon:'105mm + ERA', nat:'chn'},
            {id:'ztz88b', n:'ZTZ88B', tp:'mbt', era:'late', weapon:'105mm Type 83 + 稳定器 + 激光测距', nat:'chn'},
            {id:'ztz88a', n:'ZTZ88A', tp:'mbt', era:'late', weapon:'105mm长身管 + 改进火控', nat:'chn'},
            {id:'ztz96', n:'ZTZ96', tp:'mbt', era:'late', weapon:'125mm + 自动装弹', nat:'chn'},
            {id:'ztz96a', n:'ZTZ96A', tp:'mbt', era:'modern', weapon:'125mm + 复合/爆反', nat:'chn'},
            {id:'ztz99ii', n:'ZTZ99-II', tp:'mbt', era:'modern', weapon:'125mm + 自动装弹 + ERA', nat:'chn'},
            {id:'ztz99iii', n:'ZTZ99-III', tp:'mbt', era:'modern', weapon:'125mm + 自动装弹 + ERA', nat:'chn'},
            {id:'ztz99a', n:'ZTZ99A', tp:'mbt', era:'modern', weapon:'125mm + 自动装弹 + 复合/爆反', nat:'chn'},
            {id:'zsd63pg87', n:'ZSD63/PG87', tp:'aa', era:'mid', weapon:'25mm PG87', nat:'chn'},
            {id:'zsl92', n:'ZSL92', tp:'aa', era:'late', weapon:'25mm PGZ95式', nat:'chn'},
            {id:'wz305', n:'WZ305', tp:'aa', era:'late', weapon:'双37mm', nat:'chn'},
            {id:'pgz04a', n:'PGZ04A', tp:'aa', era:'modern', weapon:'35mm机关炮 + 导弹', nat:'chn'},
            {id:'tor_m1_cn', n:'Tor-M1', tp:'aa', era:'modern', weapon:'9M330地空导弹', nat:'chn'},
            {id:'pgz09', n:'PGZ09', tp:'aa', era:'modern', weapon:'双35mm + 雷达', nat:'chn'},
            {id:'su76mcn', n:'SU-76M', tp:'spg', era:'early', weapon:'76mm ZiS-3', nat:'chn'},
            {id:'lvtzis2', n:'LVT(A)(4) (ZiS-2)', tp:'spg', era:'early', weapon:'57mm ZiS-2', nat:'chn'},
            {id:'isu152cn', n:'ISU-152', tp:'spg', era:'early', weapon:'152mm ML-20S', nat:'chn'},
            {id:'isu122cn', n:'ISU-122', tp:'spg', era:'early', weapon:'122mm A-19S', nat:'chn'},
            {id:'su100_2cn', n:'SU-100', tp:'spg', era:'early', weapon:'100mm D-10S', nat:'chn'},
            {id:'plz83', n:'PLZ83', tp:'spg', era:'late', weapon:'152mm PL66', nat:'chn'},
            {id:'ptz89', n:'PTZ89', tp:'spg', era:'late', weapon:'120mm反坦克炮', nat:'chn'},
            {id:'ptl02', n:'PTL02', tp:'lt', era:'late', weapon:'100mm线膛炮', nat:'chn'},
            {id:'aft09', n:'AFT09', tp:'atgm', era:'modern', weapon:'HJ-9 ATGM', nat:'chn'},
            {id:'zbd04a', n:'ZBD04A', tp:'lt', era:'modern', weapon:'100mm炮射导弹 + 30mm', nat:'chn'},
            {id:'ztl11', n:'ZTL11', tp:'lt', era:'modern', weapon:'105mm线膛炮', nat:'chn'},
            {id:'t3485_215', n:'T-34-85 No.215', tp:'mbt', era:'early', weapon:'85mm', nat:'chn'},
            {id:'is2_402', n:'IS-2 No.402', tp:'mbt', era:'early', weapon:'122mm', nat:'chn'},
            {id:'ztz59a', n:'ZTZ59A', tp:'mbt', era:'mid', weapon:'100mm + 稳定器', nat:'chn'},
            {id:'type69iia2', n:'Type 69-IIA', tp:'mbt', era:'late', weapon:'100mm + 激光测距', nat:'chn'},
            {id:'object122mt', n:'Object 122MT \'MC\'', tp:'mbt', era:'late', weapon:'120mm实验炮', nat:'chn'},
            {id:'wma301', n:'WMA301', tp:'lt', era:'late', weapon:'105mm + 激光测距', nat:'chn'},
            {id:'ztz96ap', n:'ZTZ96A (P)', tp:'mbt', era:'modern', weapon:'125mm + 改进装甲', nat:'chn'},
            {id:'qn506', n:'QN506', tp:'lt', era:'modern', weapon:'30mm + 多型反坦克导弹', nat:'chn'},
            {id:'plz83130', n:'PLZ83-130', tp:'spg', era:'late', weapon:'130mm火炮', nat:'chn'},
            {id:'t62n545', n:'T-62 No.545', tp:'mbt', era:'mid', weapon:'115mm', nat:'chn'},
            {id:'wz1411', n:'WZ141-1', tp:'lt', era:'mid', weapon:'85mm', nat:'chn'},
            {id:'plz05', n:'PLZ05', tp:'spg', era:'modern', weapon:'155mm PLZ-05', nat:'chn'},
            {id:'hq17', n:'HQ17', tp:'aa', era:'modern', weapon:'地空导弹', nat:'chn'},
            {id:'cs_sa5', n:'CS/SA5', tp:'aa', era:'modern', weapon:'35mm机关炮 + 导弹', nat:'chn'},
            {id:'hq11', n:'HQ11', tp:'aa', era:'modern', weapon:'近程防空导弹', nat:'chn'},
            {id:'ztz96b', n:'ZTZ96B', tp:'mbt', era:'modern', weapon:'125mm + 自动装弹 + 改进动力', nat:'chn'},
            {id:'vt4', n:'VT4', tp:'mbt', era:'modern', weapon:'125mm + 自动装弹 + ERA', nat:'chn'},
            {id:'mbt2000', n:'MBT-2000', tp:'mbt', era:'modern', weapon:'125mm + 自动装弹', nat:'chn'},
            {id:'wz1001', n:'WZ1001(E) LCT', tp:'mbt', era:'modern', weapon:'125mm + 自动装弹', nat:'chn'},
            {id:'vt4a1', n:'VT4A1', tp:'mbt', era:'modern', weapon:'125mm + 自动装弹 + ERA', nat:'chn'},
            {id:'bf109b1', n:'Bf 109 B-1', tp:'plane', era:'early', weapon:'2×7.92mm MG17', nat:'ger'},
            {id:'bf109c1', n:'Bf 109 C-1', tp:'plane', era:'early', weapon:'2×7.92mm MG17', nat:'ger'},
            {id:'bf109e1', n:'Bf 109 E-1', tp:'plane', era:'early', weapon:'2×7.92mm + 2×20mm', nat:'ger'},
            {id:'bf109e3', n:'Bf 109 E-3', tp:'plane', era:'early', weapon:'20mm MG FF/M', nat:'ger'},
            {id:'bf109f1', n:'Bf 109 F-1', tp:'plane', era:'early', weapon:'20mm MG FF/M', nat:'ger'},
            {id:'bf109f2', n:'Bf 109 F-2', tp:'plane', era:'early', weapon:'15mm MG151', nat:'ger'},
            {id:'bf109f4', n:'Bf 109 F-4', tp:'plane', era:'early', weapon:'20mm MG151', nat:'ger'},
            {id:'bf109g6', n:'Bf 109 G-6', tp:'plane', era:'early', weapon:'20mm MG151 + 13mm MG131', nat:'ger'},
            {id:'bf109g10', n:'Bf 109 G-10', tp:'plane', era:'early', weapon:'30mm MK108', nat:'ger'},
            {id:'bf109k4', n:'Bf 109 K-4', tp:'plane', era:'early', weapon:'30mm MK108', nat:'ger'},
            {id:'fw190a1', n:'Fw 190 A-1', tp:'plane', era:'early', weapon:'20mm MG FF + 7.92mm', nat:'ger'},
            {id:'fw190a4', n:'Fw 190 A-4', tp:'plane', era:'early', weapon:'20mm MG151', nat:'ger'},
            {id:'fw190a5', n:'Fw 190 A-5', tp:'plane', era:'early', weapon:'20mm MG151', nat:'ger'},
            {id:'fw190d9', n:'Fw 190 D-9', tp:'plane', era:'early', weapon:'20mm MG151 + 13mm MG131', nat:'ger'},
            {id:'fw190d12', n:'Fw 190 D-12', tp:'plane', era:'early', weapon:'30mm MK108 + 20mm', nat:'ger'},
            {id:'ta152h1', n:'Ta 152 H-1', tp:'plane', era:'early', weapon:'20mm MG151 + 30mm MK108', nat:'ger'},
            {id:'me262a1', n:'Me 262 A-1a', tp:'plane', era:'early', weapon:'4×30mm MK108', nat:'ger'},
            {id:'me163b', n:'Me 163 B', tp:'plane', era:'early', weapon:'2×30mm MK108', nat:'ger'},
            {id:'he162a2', n:'He 162 A-2', tp:'plane', era:'early', weapon:'2×20mm MG151', nat:'ger'},
            {id:'ho229', n:'Ho 229 V3', tp:'plane', era:'early', weapon:'4×30mm MK103', nat:'ger'},
            {id:'ju87b2', n:'Ju 87 B-2', tp:'plane', era:'early', weapon:'250/500kg炸弹', nat:'ger'},
            {id:'ju87g1', n:'Ju 87 G-1', tp:'plane', era:'early', weapon:'2×37mm BK 3,7', nat:'ger'},
            {id:'ju87d5', n:'Ju 87 D-5', tp:'plane', era:'early', weapon:'炸弹 + 机炮', nat:'ger'},
            {id:'hs129b2', n:'Hs 129 B-2', tp:'plane', era:'early', weapon:'30mm机炮/对地武器', nat:'ger'},
            {id:'hs129b3', n:'Hs 129 B-3', tp:'plane', era:'early', weapon:'75mm BK 7,5', nat:'ger'},
            {id:'me410a1', n:'Me 410 A-1', tp:'plane', era:'early', weapon:'20mm MG151 + 13mm MG131', nat:'ger'},
            {id:'me410b6', n:'Me 410 B-6/R3', tp:'plane', era:'early', weapon:'20mm + 30mm', nat:'ger'},
            {id:'do335a1', n:'Do 335 A-1', tp:'plane', era:'early', weapon:'30mm MK103 + 20mm', nat:'ger'},
            {id:'ar234b2', n:'Ar 234 B-2', tp:'plane', era:'early', weapon:'炸弹 + 机炮', nat:'ger'},
            {id:'ar234c3', n:'Ar 234 C-3', tp:'plane', era:'early', weapon:'4×20mm MG151', nat:'ger'},
            {id:'f84fg', n:'F-84F Thunderstreak', tp:'plane', era:'mid', weapon:'6×12.7mm M3 + 火箭/炸弹', nat:'ger'},
            {id:'mig21mfg', n:'MiG-21MF', tp:'plane', era:'late', weapon:'23mm GSh-23L + R-3/R-13', nat:'ger'},
            {id:'f4fg', n:'F-4F Phantom II', tp:'plane', era:'late', weapon:'20mm M61 + AIM-9', nat:'ger'},
            {id:'tornadog', n:'Tornado IDS', tp:'plane', era:'modern', weapon:'27mm BK-27 + 制导炸弹/导弹', nat:'ger'},
            {id:'f104g', n:'F-104G', tp:'plane', era:'late', weapon:'20mm M61A1 + AIM-9', nat:'ger'},
            {id:'alphaJetg', n:'Alpha Jet A', tp:'plane', era:'late', weapon:'27mm机炮/火箭/炸弹', nat:'ger'},
            {id:'mig23bng', n:'MiG-23BN', tp:'plane', era:'late', weapon:'23mm + 对地武器', nat:'ger'},
            {id:'la11cn', n:'La-11', tp:'plane', era:'early', weapon:'3×23mm机炮', nat:'chn'},
            {id:'la9cn', n:'La-9', tp:'plane', era:'early', weapon:'4×23mm NS-23', nat:'chn'},
            {id:'mig9cn', n:'MiG-9', tp:'plane', era:'early', weapon:'1×37mm + 2×23mm', nat:'chn'},
            {id:'mig9lcn', n:'MiG-9 (l)', tp:'plane', era:'early', weapon:'1×37mm + 2×23mm', nat:'chn'},
            {id:'j2', n:'J-2', tp:'plane', era:'early', weapon:'37mm + 23mm', nat:'chn'},
            {id:'j4', n:'J-4', tp:'plane', era:'early', weapon:'37mm + 23mm', nat:'chn'},
            {id:'j6a', n:'J-6A', tp:'plane', era:'mid', weapon:'2×30mm', nat:'chn'},
            {id:'j7ii', n:'J-7II', tp:'plane', era:'late', weapon:'2×30mm + PL-2', nat:'chn'},
            {id:'j7d', n:'J-7D', tp:'plane', era:'late', weapon:'2×30mm + PL-2/5', nat:'chn'},
            {id:'j7e', n:'J-7E', tp:'plane', era:'late', weapon:'2×30mm + PL-5B/E', nat:'chn'},
            {id:'j8b', n:'J-8B', tp:'plane', era:'late', weapon:'23mm + PL-5', nat:'chn'},
            {id:'j8f', n:'J-8F', tp:'plane', era:'modern', weapon:'23mm + PL-8/PL-12', nat:'chn'},
            {id:'j10a', n:'J-10A', tp:'plane', era:'modern', weapon:'23mm + PL-8/中距导弹', nat:'chn'},
            {id:'j10c', n:'J-10C', tp:'plane', era:'modern', weapon:'23mm + PL-8/PL-12', nat:'chn'},
            {id:'j11', n:'J-11', tp:'plane', era:'modern', weapon:'30mm + R-27/R-73', nat:'chn'},
            {id:'j11a', n:'J-11A', tp:'plane', era:'modern', weapon:'30mm + 中距/近距导弹', nat:'chn'},
            {id:'j11b', n:'J-11B', tp:'plane', era:'modern', weapon:'30mm + PL-8/PL-12', nat:'chn'},
            {id:'j15t', n:'J-15T', tp:'plane', era:'modern', weapon:'30mm + 舰载航空武器', nat:'chn'},
            {id:'su30mkk', n:'Su-30MKK', tp:'plane', era:'modern', weapon:'30mm + 多用途制导武器', nat:'chn'},
            {id:'il10_1946', n:'IL-10 (1946)', tp:'plane', era:'early', weapon:'23mm/37mm + 炸弹', nat:'chn'},
            {id:'q5early', n:'Q-5 early', tp:'plane', era:'late', weapon:'23mm + 对地炸弹/火箭', nat:'chn'},
            {id:'q5a', n:'Q-5A', tp:'plane', era:'late', weapon:'23mm + 对地武器', nat:'chn'},
            {id:'q5l', n:'Q-5L', tp:'plane', era:'modern', weapon:'23mm + 激光制导炸弹', nat:'chn'},
            {id:'jh7', n:'JH-7', tp:'plane', era:'late', weapon:'23mm + 对地导弹/炸弹', nat:'chn'},
            {id:'jh7a', n:'JH-7A', tp:'plane', era:'modern', weapon:'23mm + 精确制导武器', nat:'chn'},
            {id:'jh7a2', n:'JH-7A2', tp:'plane', era:'modern', weapon:'23mm + 精确制导武器', nat:'chn'},
            {id:'tu2s44', n:'Tu-2S-44', tp:'plane', era:'early', weapon:'20mm + 炸弹', nat:'chn'},
            {id:'tu4', n:'Tu-4', tp:'plane', era:'early', weapon:'23mm自卫炮 + 重磅炸弹', nat:'chn'},
            {id:'h5', n:'H-5', tp:'plane', era:'mid', weapon:'23mm自卫炮 + 炸弹', nat:'chn'},
            {id:'qing6', n:'Qing-6', tp:'plane', era:'early', weapon:'活塞发动机轰炸机 + 炸弹', nat:'chn'},
            {id:'bo105p1m', n:'BO 105 PAH-1', tp:'plane', era:'late', weapon:'20mm机炮/ATGM', nat:'ger'},
            {id:'bo105pah1', n:'BO 105 PAH-1A1', tp:'plane', era:'late', weapon:'HOT-2 ATGM', nat:'ger'},
            {id:'uh1d', n:'UH-1D', tp:'plane', era:'mid', weapon:'机枪/火箭', nat:'ger'},
            {id:'mi24pger', n:'Mi-24P (德国)', tp:'plane', era:'late', weapon:'30mm机炮 + ATGM', nat:'ger'},
            {id:'tigeruh', n:'Tiger UHT', tp:'plane', era:'modern', weapon:'30mm机炮吊舱 + PARS 3 LR', nat:'ger'},
            {id:'z11wa', n:'Z-11WA', tp:'plane', era:'late', weapon:'机炮/火箭/ATGM', nat:'chn'},
            {id:'z9w', n:'Z-9W', tp:'plane', era:'late', weapon:'23mm + HJ-8', nat:'chn'},
            {id:'z9wa', n:'Z-9WA', tp:'plane', era:'late', weapon:'机炮 + HJ-8', nat:'chn'},
            {id:'z19', n:'Z-19', tp:'plane', era:'modern', weapon:'机炮 + HJ-10', nat:'chn'},
            {id:'z10', n:'Z-10', tp:'plane', era:'modern', weapon:'30mm机炮 + HJ-10', nat:'chn'},
            {id:'z10a', n:'Z-10A', tp:'plane', era:'modern', weapon:'30mm机炮 + HJ-10', nat:'chn'},
            {id:'z10me', n:'Z-10ME', tp:'plane', era:'modern', weapon:'30mm机炮 + HJ-10', nat:'chn'},
            {id:'m109g_de', n:'M109G', tp:'spg', era:'mid', weapon:'155mm M126', nat:'ger'},
            {id:'marder1a3_de', n:'Marder 1A3', tp:'lt', era:'late', weapon:'20mm Rh202 + Milan', nat:'ger'},
            {id:'df105', n:'DF105', tp:'lt', era:'late', weapon:'105mm CN-105-57', nat:'ger'},
            {id:'leo1a5', n:'Leopard 1A5', tp:'mbt', era:'late', weapon:'105mm L7A3 + EMES 18', nat:'ger'},
            {id:'m48a2ga2', n:'M48A2 G A2', tp:'mbt', era:'late', weapon:'105mm L7A3 + 火控', nat:'ger'},
            {id:'m48super', n:'M48 Super', tp:'mbt', era:'late', weapon:'105mm L7A3 + 改进火控', nat:'ger'},
            {id:'leoa1a1l44', n:'Leopard A1A1 (L/44)', tp:'mbt', era:'late', weapon:'105mm/120mm L/44升级型', nat:'ger'},
            {id:'turm3', n:'Turm III', tp:'mbt', era:'late', weapon:'105mm L7A1', nat:'ger'},
            {id:'c2a1', n:'C2A1', tp:'mbt', era:'late', weapon:'105mm L7 + 激光测距', nat:'ger'},
            {id:'tam2ip', n:'TAM 2IP', tp:'lt', era:'late', weapon:'105mm L7A2 + 附加装甲', nat:'ger'},
            {id:'ru251', n:'Ru 251', tp:'lt', era:'late', weapon:'90mm Rheinmetall', nat:'ger'},
            {id:'raketenautomat', n:'Raketenautomat', tp:'atgm', era:'late', weapon:'RZ-3 反坦克火箭', nat:'ger'},
            {id:'rakjpz2hot', n:'RakJPz 2 (HOT)', tp:'atgm', era:'late', weapon:'HOT ATGM', nat:'ger'},
            {id:'jaguar1', n:'Jaguar 1', tp:'atgm', era:'late', weapon:'HOT ATGM', nat:'ger'},
            {id:'jaguar2', n:'Jaguar 2', tp:'atgm', era:'late', weapon:'TOW ATGM', nat:'ger'},
            {id:'wiesel1a4', n:'Wiesel 1A4', tp:'atgm', era:'late', weapon:'TOW-2', nat:'ger'},
            {id:'ozelot', n:'Ozelot', tp:'aa', era:'late', weapon:'Stinger', nat:'ger'},
            {id:'flarakrad', n:'FlaRakRad', tp:'aa', era:'modern', weapon:'VT1防空导弹 + 搜索雷达', nat:'ger'},
            {id:'leo2pso', n:'Leopard 2 PSO', tp:'mbt', era:'modern', weapon:'120mm Rh-120 L/44 + 城市附加装甲', nat:'ger'},
            {id:'leo2a7v', n:'Leopard 2A7V', tp:'mbt', era:'modern', weapon:'120mm Rh120 L/55 A1 + 三代热像', nat:'ger'},
            {id:'pumavjtf', n:'Puma VJTF', tp:'lt', era:'modern', weapon:'30mm MK30-2 + MELLS', nat:'ger'},
            {id:'boxermgs', n:'Boxer MGS', tp:'lt', era:'modern', weapon:'105mm MGS火炮', nat:'ger'},
            {id:'luchsa2', n:'Luchs A2', tp:'lt', era:'late', weapon:'20mm机关炮', nat:'ger'},
            {id:'spz123', n:'SPz 12-3 LGS', tp:'lt', era:'mid', weapon:'20mm机关炮', nat:'ger'},
            {id:'cl13mk5', n:'CL-13A Mk 5', tp:'plane', era:'mid', weapon:'12.7mm机枪', nat:'ger'},
            {id:'cl13bmk6', n:'CL-13B Mk.6', tp:'plane', era:'mid', weapon:'20mm机炮', nat:'ger'},
            {id:'f86k', n:'F-86K', tp:'plane', era:'mid', weapon:'4×20mm + 空空导弹', nat:'ger'},
            {id:'f104g_de', n:'F-104G', tp:'plane', era:'late', weapon:'20mm M61A1 + AIM-9', nat:'ger'},
            {id:'mig29g', n:'MiG-29G', tp:'plane', era:'modern', weapon:'30mm GSh-30-1 + R-27/R-73', nat:'ger'},
            {id:'ef2000', n:'Eurofighter Typhoon', tp:'plane', era:'modern', weapon:'27mm Mauser BK-27 + IRIS-T/中距导弹', nat:'ger'},
            {id:'g91r3', n:'G.91 R/3', tp:'plane', era:'late', weapon:'4×12.7mm + 火箭/炸弹', nat:'ger'},
            {id:'g91r4', n:'G.91 R/4', tp:'plane', era:'late', weapon:'4×12.7mm + 火箭/炸弹', nat:'ger'},
            {id:'f4fkws', n:'F-4F KWS LV', tp:'plane', era:'modern', weapon:'20mm M61 + AIM-9L', nat:'ger'},
            {id:'tornadoassta1', n:'Tornado IDS ASSTA1', tp:'plane', era:'modern', weapon:'27mm + 精确制导弹药', nat:'ger'},
            {id:'alouette2', n:'SA 313B Alouette II', tp:'plane', era:'mid', weapon:'机枪/火箭', nat:'ger'},
            {id:'bo105cb2', n:'BO 105 CB-2', tp:'plane', era:'late', weapon:'20mm/ATGM', nat:'ger'},
            {id:'pumavjtf_heli', n:'Puma VJTF', tp:'plane', era:'modern', weapon:'火箭/机炮', nat:'ger'},
            {id:'jh7a_proto', n:'JH-7A Prototype', tp:'plane', era:'modern', weapon:'23mm + 精确制导武器', nat:'chn'},
            {id:'z19e', n:'Z-19E', tp:'plane', era:'late', weapon:'机炮 + HJ-10', nat:'chn'},
            {id:'gazelle342', n:'SA.342L Gazelle', tp:'plane', era:'mid', weapon:'机炮/火箭/ATGM', nat:'chn'},
            {id:'plz05cn', n:'PLZ05', tp:'spg', era:'modern', weapon:'155mm PLZ-05', nat:'chn'},
            {id:'hq17cn', n:'HQ17', tp:'aa', era:'modern', weapon:'地空导弹', nat:'chn'},
            {id:'hq11cn', n:'HQ11', tp:'aa', era:'modern', weapon:'近程防空导弹', nat:'chn'},
            {id:'wz1411cn', n:'WZ141-1', tp:'lt', era:'mid', weapon:'85mm', nat:'chn'},
        ];
        // ===== WT科技树批量扩充 =====
        // 名单参考当前 War Thunder Wiki 的国家车辆 Operator/科技树页面；
        // 游戏内数值为本项目平衡值，历史型号/主武器用于时代与配置识别，不直接复制 WT 的伤害数值。
        function makeTreeUnitData(v) {
            const genericArmor = {front:{base:'thin_steel'},left:{base:'thin_steel'},right:{base:'thin_steel'},rear:{base:'thin_steel'}};
            if (v.tp === 'plane') {
                return { armor:null, ammo:[
                    createAmmo(v.weapon, 'cannon', v.era==='modern'?13:(v.era==='late'?11:9), 35, .86),
                    createAmmo('对地武器', 'he', v.era==='modern'?38:(v.era==='late'?30:24), 80, .82)
                ] };
            }
            if (v.tp === 'aa') {
                return { armor:genericArmor, ammo:[
                    createAmmo(v.weapon, 'aa_gun', v.era==='modern'?11:9, 35, .88)
                ] };
            }
            if (v.tp === 'atgm') {
                return { armor:genericArmor, ammo:[
                    createAmmo(v.weapon, 'atgm', v.era==='modern'?24:20, v.era==='early'?70:(v.era==='mid'?90:115), .88, 2, '制导')
                ] };
            }
            if (v.tp === 'spg') {
                return { armor:genericArmor, ammo:[
                    createAmmo(v.weapon, v.era==='early'?'ap':'apfsds', v.era==='modern'?30:(v.era==='late'?27:23), v.era==='modern'?105:(v.era==='late'?90:65), .86),
                    createAmmo('HE', 'he', v.era==='modern'?22:18, 30, .78)
                ] };
            }
            const armor = v.era==='modern'
                ? {front:{base:'composite'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}}
                : v.era==='late'
                ? {front:{base:'thick_steel'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}}
                : {front:{base:'thick_steel'},left:{base:'medium_steel'},right:{base:'medium_steel'},rear:{base:'thin_steel'}};
            const ammoType = v.era==='early' ? 'ap' : (v.era==='mid' ? 'apfsds' : 'apfsds');
            const pen = v.era==='early'?65:(v.era==='mid'?82:(v.era==='late'?98:115));
            const dmg = v.tp==='lt' ? 20 : (v.era==='modern'?30:(v.era==='late'?27:24));
            return { armor, ammo:[
                createAmmo(v.weapon, ammoType, dmg, pen, .93),
                createAmmo(v.era==='early'?'HE':'HEAT-FS', 'heat', v.era==='modern'?24:20, v.era==='early'?60:90, .88)
            ] };
        }
        function addTreeExpansion() {
            TREE_EXPANSION.forEach(v => {
                if (CARDS_BASE.some(c => c.id === v.id)) return;
                UNITS_DATA[v.id] = makeTreeUnitData(v);
                const cost = v.tp==='plane' ? (v.era==='modern'?14:(v.era==='late'?11:8))
                    : v.tp==='aa' ? (v.era==='modern'?9:6)
                    : v.tp==='atgm' ? (v.era==='modern'?9:7)
                    : v.tp==='spg' ? (v.era==='modern'?9:6)
                    : v.era==='modern' ? 12 : (v.era==='late'?9:(v.era==='mid'?7:4));
                const hp = v.tp==='plane' ? 25 : (v.tp==='aa'||v.tp==='atgm'||v.tp==='lt'?22:(v.era==='modern'?48:36));
                const rar = v.era==='modern' && (v.tp==='mbt'||v.tp==='plane') ? 'elite' : 'normal';
                CARDS_BASE.push({id:v.id,n:v.n,nat:v.nat,tp:v.tp,rar,cost,hp,era:v.era,service:'War Thunder科技树收录型号',config:v.weapon});
            });
        }
        addTreeExpansion();

        /* ========== v0.7.0 现代双国限定卡池 ========== */
        const MODERN_ROSTER = [
            // 美国：补足至40张现代卡
            ['m1a1aim','M1A1 AIM','mbt','elite',15,'120mm M256 + M829A1/A2'],
            ['m1a1sa','M1A1 SA','mbt','elite',16,'120mm M256 + M829A1/A2'],
            ['m1a1fep','M1A1 FEP','mbt','elite',17,'120mm M256 + M829A2/A3'],
            ['m1a2tusk','M1A2 TUSK II','mbt','ace',19,'120mm M256 + TUSK II'],
            ['m1a2sep2tusk','M1A2 SEP v2 TUSK II','mbt','ace',20,'120mm M256 + TUSK II'],
            ['m1a2sep3tusk','M1A2 SEP v3 TUSK','mbt','ace',21,'120mm M256 + M829A4'],
            ['m1127','M1127 Stryker RV','lt','normal',6,'M2HB 12.7mm + 侦察系统'],
            ['m1296','M1296 Stryker Dragoon','lt','elite',10,'30mm Mk44 Bushmaster II'],
            ['m1126','M1126 Stryker ICV','lt','normal',7,'M2HB 12.7mm'],
            ['m2a3','M2A3 Bradley','lt','elite',11,'25mm M242 + TOW-2'],
            ['m2a4','M2A4 Bradley','lt','elite',13,'25mm M242 + TOW-2B'],
            ['m7bfist','M7A3 BFIST','lt','normal',8,'25mm M242 + 火控/侦察'],
            ['m1117','M1117 Guardian','lt','normal',5,'40mm Mk19 + M2HB'],
            ['m109a6','M109A6 Paladin','spg','elite',11,'155mm M284'],
            ['m270a1','M270A1 MLRS','spg','elite',13,'227mm M26/制导火箭'],
            ['himars','M142 HIMARS','spg','ace',15,'227mm GMLRS'],
            ['msorad','M-SHORAD','aa','elite',12,'30mm XM914 + Stinger/地狱火'],
            ['patriot','MIM-104 Patriot','aa','ace',17,'PAC-2/PAC-3拦截弹'],
            ['nasams','NASAMS','aa','elite',14,'AIM-120 防空导弹'],
            ['f15c','F-15C','plane','elite',15,'20mm M61 + AIM-120'],
            ['f16d','F-16D','plane','elite',15,'20mm M61 + AIM-120'],
            ['f22a','F-22A Raptor','plane','ace',20,'20mm M61A2 + AIM-120D'],
            ['f35a','F-35A Lightning II','plane','ace',20,'25mm GAU-22/A + AIM-120'],
            ['ah64d','AH-64D Apache','plane','elite',15,'30mm M230 + AGM-114'],
            ['ah64e','AH-64E Apache Guardian','plane','ace',18,'30mm M230 + AGM-114R'],
            // 苏联/俄罗斯：补足至40张现代卡
            ['t72b316','T-72B3(2016)','mbt','elite',16,'125mm 2A46M-5 + 3BM60'],
            ['t90ms','T-90MS','mbt','ace',19,'125mm 2A46M-5 + 3BM60'],
            ['t14','T-14 Armata','mbt','ace',21,'125mm 2A82-1M + 3BM69'],
            ['t15','T-15 Armata','lt','ace',17,'30mm 2A42 + Kornet'],
            ['bmp3','BMP-3','lt','normal',7,'100mm 2A70 + 30mm 2A72'],
            ['bmp3m','BMP-3M','lt','elite',11,'100mm 2A70 + 30mm 2A72'],
            ['bmd4m','BMD-4M','lt','elite',10,'100mm 2A70 + 30mm 2A72'],
            ['kurganets','Kurganets-25','lt','elite',12,'30mm + Kornet'],
            ['btr82a2','BTR-82A','lt','normal',5,'30mm 2A72'],
            ['2s19m2','2S19M2 Msta-S','spg','elite',12,'152mm 2A64M2'],
            ['2s31','2S31 Vena','spg','elite',10,'120mm迫击炮'],
            ['2s23','2S23 Nona-SVK','spg','normal',8,'120mm 2A60'],
            ['tunguska','2S6M1 Tunguska','aa','elite',12,'30mm 2A38M + 9M311'],
            ['torm2','Tor-M2','aa','ace',16,'9M331/9M338K'],
            ['bukm3','Buk-M3','aa','ace',18,'9M317M/9M317ME'],
            ['s300v4','S-300V4','aa','ace',20,'9M83M/9M82MD'],
            ['su25sm3','Su-25SM3','plane','elite',13,'30mm GSh-30-2 + 制导武器'],
            ['su30sm','Su-30SM','plane','elite',16,'30mm GSh-30-1 + R-77'],
            ['su35s','Su-35S','plane','ace',19,'30mm GSh-30-1 + R-77'],
            ['mig31bm','MiG-31BM','plane','ace',18,'R-37M + R-77-1'],
            ['ka52','Ka-52','plane','ace',17,'30mm 2A42 + Vikhr'],
            ['mi28nm','Mi-28NM','plane','ace',17,'30mm 2A42 + LMUR'],
            ['mi8amtsh','Mi-8AMTSh-VN','plane','elite',12,'机炮/火箭/反坦克导弹']
        ];
        MODERN_ROSTER.push(
            ['mi24p','Mi-24P','plane','elite',13,'30mm GSh-30-2 + Shturm'],
            ['mi35m','Mi-35M','plane','elite',14,'23mm GSh-23L + Ataka'],
            ['mi28n','Mi-28N','plane','elite',15,'30mm 2A42 + Vikhr'],
            ['ka50','Ka-50','plane','elite',15,'30mm 2A42 + Vikhr'],
            ['su57','Su-57','plane','ace',21,'30mm 9A1-4071K + R-77M'],
            ['su24m2','Su-24M2','plane','elite',13,'GSh-6-23M + 制导炸弹'],
            ['su27sm','Su-27SM','plane','elite',15,'30mm GSh-30-1 + R-77'],
            ['mig29smt','MiG-29SMT','plane','elite',15,'30mm GSh-30-1 + R-77'],
            ['mig35','MiG-35','plane','ace',17,'30mm GSh-30-1 + R-77-1'],
            ['t80ue1','T-80UE-1','mbt','elite',15,'125mm 2A46M-1 + 3BM46'],
            ['f15ex','F-15EX Eagle II','plane','ace',20,'20mm M61A1 + AIM-120D']
        );
        const existingIds = new Set(CARDS_BASE.map(c => c.id));
        MODERN_ROSTER.forEach(([id,n,tp,rar,cost,config]) => {
            if (!existingIds.has(id)) CARDS_BASE.push({id,n,nat: ['mi8amtsh','mi24p','mi35m','mi28n','ka50','su57','su24m2','su27sm','mig29smt','mig35'].includes(id) ? 'ussr' : (id.startsWith('m')||['f15c','f16d','f22a','f35a','f15ex','ah64d','ah64e'].includes(id) ? 'us' : 'ussr'),tp,rar,cost,hp: tp==='plane'?25:(tp==='aa'||tp==='spg'?40:48),era:'modern',service:'现代扩展卡池',config});
        });
        // 当前版本只开放现代美系/苏系各40张；其他国家与时代保留数据框架。
        const OPEN_US = CARDS_BASE.filter(c=>c.nat==='us' && cardEra(c)==='modern').slice(0,40);
        const OPEN_USSR = CARDS_BASE.filter(c=>c.nat==='ussr' && cardEra(c)==='modern').slice(0,40);
        const OPEN_IDS = new Set([...OPEN_US,...OPEN_USSR].map(c=>c.id));
        const ORIGINAL_CARDS_BASE = CARDS_BASE.slice();
        CARDS_BASE.splice(0, CARDS_BASE.length, ...CARDS_BASE.filter(c=>OPEN_IDS.has(c.id)));

        const CARDS = CARDS_BASE.map(c => ({
            ...c,
            era: cardEra(c),
            unitData: UNITS_DATA[c.id] || { armor: { front: { base: 'thin_steel' }, left: { base: 'thin_steel' }, right: { base: 'thin_steel' }, rear: { base: 'thin_steel' } }, ammo: [createAmmo('默认攻击', 'apfsds', 10, 10, 0.95)] }
        }));
        const CARD = {};
        CARDS.forEach(c => CARD[c.id] = c);

        