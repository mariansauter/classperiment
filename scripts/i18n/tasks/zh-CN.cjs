// Task texts for messages/zh-CN.json (tasks.*), written by scripts/i18n/import.cjs;
// keyed like scripts/i18n/tasks/de.cjs. The messages generator builds the sparse
// tasks.* from it: node scripts/updateTaskMessages.cjs --locale zh-CN
module.exports = {
    "categories": {
        "attention_selection": {
            "label": "注意、选择与警觉性",
            "description": "实时呈现定向、选择、时间注意和持续监测的任务。"
        },
        "conflict_control": {
            "label": "干扰、冲突与认知控制",
            "description": "关于自动化加工、反应冲突、抑制和规则切换的任务。"
        },
        "working_memory": {
            "label": "工作记忆与言语学习",
            "description": "适合课堂使用的简短任务，涉及容量限制、更新和即时记忆广度。"
        },
        "learning_exec": {
            "label": "学习、执行功能与问题解决",
            "description": "表现会随反馈、练习或重复经验而变化的任务。"
        },
        "perception_spatial": {
            "label": "知觉、空间认知与心理物理学",
            "description": "突出知觉偏差、心理变换和不确定条件下决策的任务。"
        },
        "judgement_decision": {
            "label": "判断、决策与推理",
            "description": "关于人们如何估计、选择和权衡结果的任务。"
        },
        "social_affective": {
            "label": "评价与社会认知",
            "description": "关于评价和社会判断的任务：对刺激的评价有多快，一次评价如何影响下一次评价。"
        },
        "emotion_attention": {
            "label": "情绪与注意",
            "description": "考察词语和面孔的情绪内容与注意、搜索、记忆和反应有何关系的任务。"
        }
    },
    "meta": {
        "stroop_short": {
            "displayName": "经典 Stroop 任务（2 种颜色）",
            "description": "色词干扰任务",
            "mobileTouchHint": "横屏时使用屏幕左右两侧的按钮，或使用说明中列出的键盘按键。"
        },
        "flanker": {
            "displayName": "Eriksen Flanker 任务",
            "description": "方向一致性任务",
            "mobileTouchHint": "横屏时使用屏幕左右两侧的按钮，或使用说明中列出的键盘按键。"
        },
        "visual_search_2afc": {
            "displayName": "视觉搜索（特征与联合）",
            "description": "二选一迫选（2AFC）任务，考察项目数效应",
            "mobileTouchHint": "横屏时使用屏幕左右两侧的按钮，或使用说明中列出的键盘按键。"
        },
        "simon": {
            "displayName": "Simon 任务",
            "description": "刺激–反应相容性",
            "mobileTouchHint": "横屏时使用屏幕左右两侧的按钮，或使用说明中列出的键盘按键。"
        },
        "posner_cueing": {
            "displayName": "空间注意（Posner 线索任务）",
            "description": "空间线索：外周闪光或中央箭头，判断三角形的朝向，SOA 可调",
            "mobileTouchHint": "横屏时使用屏幕左右两侧的按钮，或使用说明中列出的键盘按键。"
        },
        "popout_search": {
            "displayName": "视觉搜索（目标出现/未出现）",
            "description": "特征搜索与联合搜索，含目标未出现的试次",
            "mobileTouchHint": "横屏时使用屏幕左右两侧的按钮，或使用说明中列出的键盘按键。"
        },
        "location_probability": {
            "displayName": "字母搜索",
            "instructorName": "位置概率学习",
            "description": "在多个 L 中找出横放的 T",
            "mobileTouchHint": "横屏时使用屏幕左右两侧的按钮，或使用说明中列出的键盘按键。"
        },
        "change_detection": {
            "displayName": "变化觉察（工作记忆）",
            "description": "视觉工作记忆容量",
            "mobileTouchHint": "横屏时使用屏幕左右两侧的按钮，或使用说明中列出的键盘按键。"
        },
        "signal_detection": {
            "displayName": "信号检测",
            "description": "知觉辨别力（d′）",
            "mobileTouchHint": "横屏时使用屏幕左右两侧的按钮，或使用说明中列出的键盘按键。"
        },
        "attentional_blink": {
            "displayName": "注意瞬脱",
            "description": "注意的时间限制",
            "mobileTouchHint": "每个 RSVP 序列结束后，横屏使用屏幕上的 2–9 数字键盘，依次输入看到的第一个和第二个数字。"
        },
        "motion_decision": {
            "displayName": "随机点运动（RDK）",
            "description": "知觉证据的积累",
            "mobileTouchHint": "横屏时使用屏幕左右两侧的按钮，或使用说明中列出的键盘按键。"
        },
        "navon_global_local": {
            "displayName": "整体与局部（Navon）",
            "description": "层级字母的加工",
            "mobileTouchHint": "横屏时使用屏幕左右两侧的按钮，或使用说明中列出的键盘按键。"
        },
        "spatial_working_memory": {
            "displayName": "空间工作记忆（Corsi）",
            "description": "视觉空间序列的记忆容量",
            "mobileTouchHint": "看清正方形依次闪亮的顺序，然后按相同顺序点击。手机竖屏效果最好。"
        },
        "mental_rotation_letters": {
            "displayName": "心理旋转（字母）",
            "description": "2D 字母与数字的旋转",
            "mobileTouchHint": "横屏时使用屏幕左右两侧的按钮，或使用说明中列出的键盘按键。"
        },
        "inhibition_of_return": {
            "displayName": "返回抑制（IOR）",
            "description": "外源性线索：无预测性的闪光，判断三角形的朝向，SOA 可调",
            "mobileTouchHint": "横屏时使用屏幕左右两侧的按钮，或使用说明中列出的键盘按键。"
        },
        "task_switching": {
            "displayName": "任务切换",
            "description": "在两种规则之间切换的代价",
            "mobileTouchHint": "横屏时使用屏幕左右两侧的按钮，或使用说明中列出的键盘按键。"
        },
        "n_back": {
            "displayName": "N-back 任务",
            "description": "工作记忆的更新与监控",
            "mobileTouchHint": "横屏时使用屏幕左右两侧的按钮，或使用说明中列出的键盘按键。"
        },
        "mueller_lyer": {
            "displayName": "Müller-Lyer 错觉",
            "description": "长度错觉引起的知觉偏差",
            "mobileTouchHint": "横屏时使用屏幕左右两侧的按钮，或使用说明中列出的键盘按键。"
        },
        "stop_signal": {
            "displayName": "停止信号任务",
            "description": "由停止信号触发的反应抑制",
            "mobileTouchHint": "横屏时使用屏幕左右两侧的按钮，或使用说明中列出的键盘按键。"
        },
        "attentional_network": {
            "displayName": "注意网络任务",
            "description": "在一个任务中考察警觉、定向和冲突",
            "mobileTouchHint": "横屏时使用屏幕左右两侧的按钮，或使用说明中列出的键盘按键。"
        },
        "digit_span": {
            "displayName": "数字广度",
            "description": "顺背与倒背的即时记忆广度",
            "mobileTouchHint": "手机竖屏，用屏幕上的数字键盘输入每个序列，然后点击“提交”。"
        },
        "serial_reaction_time": {
            "displayName": "序列反应时任务",
            "description": "内隐序列学习",
            "mobileTouchHint": "横屏时使用方块下方的四个按钮，哪个位置亮起就点击哪个。"
        },
        "mental_rotation_objects": {
            "displayName": "心理旋转（3D 物体）",
            "description": "Shepard 和 Metzler 的立体图形",
            "mobileTouchHint": "横屏时使用屏幕左右两侧的按钮，或使用说明中列出的键盘按键。"
        },
        "negative_priming": {
            "displayName": "负启动",
            "description": "排除干扰项的影响",
            "mobileTouchHint": "横屏时使用屏幕左右两侧的按钮，或使用说明中列出的键盘按键。"
        },
        "left_right": {
            "displayName": "左右任务",
            "description": "字义与空间位置",
            "mobileTouchHint": "横屏时使用屏幕左右两侧的按钮，或使用说明中列出的键盘按键。"
        },
        "donders_response_types": {
            "displayName": "Donders 反应类型",
            "description": "简单反应、Go / No-Go 反应和选择反应三种条件",
            "mobileTouchHint": "横屏时使用屏幕左右两侧的按钮，或使用说明中列出的键盘按键。"
        },
        "stimulus_quality": {
            "displayName": "刺激质量任务",
            "description": "刺激模糊与加工速度",
            "mobileTouchHint": "横屏时使用屏幕左右两侧的按钮，或使用说明中列出的键盘按键。"
        },
        "posner_letter_match": {
            "displayName": "Posner 字母匹配",
            "description": "按名称匹配字母：物理相同与名称相同",
            "mobileTouchHint": "横屏时使用屏幕左右两侧的按钮，或使用说明中列出的键盘按键。"
        },
        "hearts_and_flowers": {
            "displayName": "爱心与花朵",
            "description": "一致规则、不一致规则和混合规则的区组",
            "mobileTouchHint": "横屏时使用屏幕左右两侧的按钮，或使用说明中列出的键盘按键。"
        },
        "psychomotor_vigilance": {
            "displayName": "精神运动警觉性任务",
            "description": "等待时间无法预测时持续保持准备状态",
            "mobileTouchHint": "将手机转为横屏，刺激一出现就点击任意一侧的按钮。"
        },
        "redundant_target": {
            "displayName": "圆点反应任务",
            "description": "对一个或两个圆点的简单反应",
            "mobileTouchHint": "将手机转为横屏，圆点一出现，就用惯用手的拇指点击按钮，始终点击同一侧。"
        },
        "delay_discounting": {
            "displayName": "延迟折扣",
            "description": "钱现在拿还是以后拿：五次选择，等待时间随选择调整",
            "mobileTouchHint": "点击更想要的选项，然后确认。竖屏即可。"
        },
        "contingency_learning": {
            "displayName": "快速辨认颜色",
            "instructorName": "颜色–词相倚学习",
            "description": "尽快选出与字体颜色对应的按键或按钮",
            "mobileTouchHint": "点击与字体颜色对应的颜色按钮。"
        },
        "serial_position": {
            "displayName": "记词语",
            "instructorName": "系列位置：自由回忆",
            "description": "逐个呈现词表中的词语，然后回忆，顺序不限",
            "mobileTouchHint": "输入每个记住的词，然后点击“添加”。竖屏即可。"
        },
        "semantic_priming": {
            "displayName": "是词还是非词？",
            "instructorName": "语义启动：词汇判断",
            "description": "快速判断两个字母串中的第二个是不是任务语言中真正的词",
            "mobileTouchHint": "将手机转为横屏：左侧按钮表示“词”，右侧按钮表示“非词”。"
        },
        "framing": {
            "displayName": "关于两个方案的决定",
            "instructorName": "风险选择中的框架效应",
            "description": "在一个假想情境中，从两个救助方案中选择一个",
            "mobileTouchHint": "点击你更倾向的方案，然后确认。竖屏即可。"
        },
        "anchoring": {
            "displayName": "四道估计题",
            "instructorName": "锚定效应",
            "description": "四道知识题，每题用整数作出估计",
            "mobileTouchHint": "先点击一个回答，再用键盘输入估计值。竖屏即可。"
        },
        "representativeness": {
            "displayName": "四道简短的判断题",
            "instructorName": "代表性启发：合取与基础比率",
            "description": "四个虚构的简短案例：两个比较陈述，两个用百分比估计概率",
            "mobileTouchHint": "点击一条陈述，或用键盘输入百分比。竖屏即可。"
        },
        "affective_priming": {
            "displayName": "给词语分类",
            "instructorName": "情感启动 / 评价性启动",
            "description": "又快又准地判断两个词中的第二个是积极还是消极",
            "mobileTouchHint": "将手机转为横屏：两侧的按钮上标有两个类别。"
        },
        "font_size_jol": {
            "displayName": "学习并评定词语",
            "instructorName": "元记忆错觉：字号与学习判断",
            "description": "24 个词逐个出现：每个词之后评定自己记住它的可能性，最后输入记住的词",
            "mobileTouchHint": "每个词之后点击一个数值，最后输入记住的词。竖屏即可。在浏览器允许时，任务会让屏幕保持常亮；如果手机仍然锁屏，本次实验计为中断。"
        },
        "color_report": {
            "displayName": "记忆中的颜色",
            "instructorName": "连续颜色报告：两种或六种颜色",
            "description": "记住两个或六个彩色方块，然后在色环上选出所标位置的颜色",
            "mobileTouchHint": "在色环上点击或拖动，然后点击“确认颜色”。竖屏即可；颜色显示期间请保持设备不动。"
        },
        "iat_flowers_insects": {
            "displayName": "词语归类",
            "instructorName": "IAT：花与昆虫",
            "description": "尽可能又快又准地把词语归到左侧或右侧；各环节的类别会变化",
            "mobileTouchHint": "请横屏使用手机：两侧的按钮显示当前环节的类别。"
        },
        "truth_effect": {
            "displayName": "判断陈述",
            "instructorName": "真相错觉：重复与可信度",
            "description": "阅读关于天文学的简短陈述，稍后再作判断",
            "mobileTouchHint": "每条陈述出现后，点击其中一个回答按钮。竖屏即可。"
        },
        "gabor_contrast": {
            "displayName": "辨认条纹",
            "instructorName": "Gabor 图案：对比度与可觉察性",
            "description": "判断条纹向哪一边倾斜。",
            "mobileTouchHint": "每个图案出现后，点击灰色区域下方两个按钮中的一个。竖屏效果最好；请把设备平放好，保持不动。"
        },
        "affect_misattribution": {
            "displayName": "判断符号",
            "instructorName": "情感错误归因程序（AMP）",
            "description": "判断陌生的符号给人的感觉比较愉快还是比较不愉快",
            "mobileTouchHint": "黑白图案出现后，点击图片框下方两个按钮中的一个。竖屏即可。",
            "contentNote": "任务中有令人愉快和令人不愉快的图片，内容是日常场景、动物和自然。"
        },
        "drm_false_recognition": {
            "displayName": "再认词语",
            "instructorName": "DRM：语义词表与错误再认",
            "description": "学习两份简短的词表，然后逐个判断词语是否在其中出现过",
            "mobileTouchHint": "在每个词下方点击“看到了”或“没看到”。竖屏即可。词表显示期间，请让页面保持在前台。浏览器支持时，屏幕在此期间不会熄灭。"
        },
        "sperling_partial_report": {
            "displayName": "一眼看字母",
            "instructorName": "Sperling 部分报告法：线索延迟",
            "description": "一组字母极短暂地出现，随后箭头指示要输入哪一行",
            "mobileTouchHint": "在字母键盘上点击箭头所指一行的字母，然后点击“确认这一行”。竖屏即可；请把设备平放好，保持不动。"
        },
        "transitive_inference": {
            "displayName": "找出排序",
            "instructorName": "传递性推理：学习隐藏的顺序",
            "description": "六个虚构的名字有固定的排序；学习判断两个名字中哪个排名更高",
            "mobileTouchHint": "点击排名更高的名字所在的卡片。竖屏即可。测试结束之前，请让本页面保持在前台。"
        },
        "false_consensus": {
            "displayName": "选择与估计",
            "instructorName": "虚假一致性：假定的相似性",
            "description": "四道简短的偏好题，每题之后估计全班的选择",
            "mobileTouchHint": "点击 A 或 B，然后用键盘输入估计值。竖屏即可。"
        },
        "allais_choices": {
            "displayName": "两次选择",
            "instructorName": "Allais 悖论：两次彩票选择",
            "description": "先回答一道关于概率的问题，再在假想的金钱方案之间作两次选择",
            "mobileTouchHint": "点击一个方案或另外两个回答之一，然后点击“保存决定”。竖屏即可。"
        },
        "repeated_pair_choices": {
            "displayName": "重复的成对选择",
            "instructorName": "非传递性：重复的成对选择（依据 Tversky, 1969）",
            "description": "在两个假想方案之间作四十次选择，每个方案或者支付一笔钱，或者支付 0 欧元",
            "mobileTouchHint": "点击一个方案或另外两个回答之一，然后保存决定。竖屏即可。"
        },
        "mere_exposure": {
            "displayName": "观看图形",
            "instructorName": "单纯曝光：重复与喜好",
            "description": "观看一组抽象图形，然后评定其中的一些",
            "mobileTouchHint": "先观看图形约一分钟，不要触碰屏幕；然后为每个图形点击 1 到 7 中的一个数值，再点击“保存评定”。竖屏即可。如果浏览器允许，观看阶段屏幕会保持常亮。"
        },
        "ease_of_retrieval": {
            "displayName": "回忆与判断",
            "instructorName": "可得性启发：提取的容易程度",
            "description": "用简短的关键词写下几个日常生活中的事例，然后回答两个简短的问题",
            "mobileTouchHint": "用屏幕键盘在每个输入框中输入一个简短的关键词，然后在两个量表上各点击一个数值并保存。竖屏即可。"
        },
        "visual_masking": {
            "displayName": "辨认短暂出现的图形",
            "instructorName": "视觉掩蔽：后向模式掩蔽",
            "description": "字母 T 短暂出现，之后选择它的横杠朝哪个方向",
            "mobileTouchHint": "四个选项框出现后，点击与看到的 T 相同的那个。竖屏即可；请把设备放稳，不要移动。"
        },
        "line_bisection": {
            "displayName": "标出中点",
            "instructorName": "线段二等分：中点与左右偏向",
            "description": "尽可能准确地标出水平线段的中点",
            "mobileTouchHint": "点击每条线段的中点，始终用同一根手指。竖屏即可；请保持设备不动。"
        },
        "weather_prediction": {
            "displayName": "根据线索预测天气",
            "instructorName": "概率类别学习：天气预测",
            "description": "每个画面出现几张卡片，预测是晴天还是雨天，并从反馈中学习两者的关系",
            "mobileTouchHint": "点击“晴天”或“雨天”。竖屏即可。在 112 次预测全部完成之前，请让页面保持在前台，不要改变窗口大小。"
        },
        "evaluative_conditioning": {
            "displayName": "名字与印象",
            "instructorName": "评价性条件作用：名字与词语的配对",
            "description": "先评定虚构的名字，再观看名字与词语一起出现，然后重新评定这些名字",
            "mobileTouchHint": "对每个名字和词语，点击七个按钮中的一个。竖屏即可。名字和词语显示期间，请让页面保持在前台；如果浏览器允许，配对期间屏幕会保持常亮。"
        },
        "schema_scene_memory": {
            "displayName": "房间与物品",
            "instructorName": "图式引导的场景记忆：办公室里有什么？",
            "description": "认真看一个房间，之后有几个简短的任务。",
            "mobileTouchHint": "点击屏幕上的按钮。竖屏即可；如果大小检查有提示，请将小屏手机转为横屏。房间显示期间，请让页面保持在前台。如果浏览器允许，屏幕会保持常亮。"
        },
        "endowment_hypothetical": {
            "displayName": "一件物品及其价格",
            "instructorName": "禀赋效应：假想估价",
            "description": "设想情境中的一件物品及其价格；不发生真实的买卖",
            "mobileTouchHint": "点击选择回答，用键盘输入金额。竖屏即可。"
        },
        "cancellation_task": {
            "displayName": "划掉圆圈",
            "instructorName": "划消任务：呈现搜索路径",
            "description": "找出所有缺口朝上的圆圈并逐个点击",
            "mobileTouchHint": "每个目标圆圈点击一次；哪些圆圈是目标，请看任务说明。整个搜索区域必须完整可见；如果区域较宽，请将手机转为横屏。"
        },
        "emotional_stroop": {
            "displayName": "彩色的词",
            "instructorName": "情绪 Stroop 任务：颜色命名",
            "description": "判断不同词语的字体颜色，并比较反应时。",
            "mobileTouchHint": "点击对应字体颜色的按钮：蓝色、绿色、橙色或紫色。竖屏即可。",
            "contentNote": "本任务也包含令人不愉快的词语，例如与危险和丧失有关的词。可以随时停止参与。"
        },
        "emotional_attentional_blink": {
            "displayName": "两个突出显示的词",
            "instructorName": "情绪性注意瞬脱：第二个目标词",
            "description": "词语一个接一个快速出现；之后选出两个突出显示的词",
            "mobileTouchHint": "回答每个问题时，点击看到的词，或点击“不知道”。竖屏即可；请把设备平放，保持不动。浏览器允许时，屏幕会保持常亮。",
            "contentNote": "本任务包含与恐惧、冲突和疼痛有关的词语。可以跳过。"
        },
        "valence_contingency": {
            "displayName": "快速归类词语",
            "instructorName": "效价相倚学习：可预测的词语类别",
            "description": "快速判断词语表示的事物令人愉快还是不愉快；每个词之前会出现一个字母串",
            "mobileTouchHint": "点击屏幕下方的“愉快”或“不愉快”。竖屏即可。词语呈现期间，请让页面保持在前台，不要改变窗口大小。"
        },
        "classical_expectancy": {
            "displayName": "图形预示事件",
            "instructorName": "经典条件作用：差异性预期学习",
            "description": "两个图形反复出现；每次估计之后出现星星的可能性有多大",
            "mobileTouchHint": "在 3 秒内点击十一个数值中的一个。竖屏即可。48 个试次期间（约 4 分钟），请让页面保持在前台，不要改变窗口大小。"
        },
        "operant_fixed_schedules": {
            "displayName": "按键得分",
            "instructorName": "操作性学习：固定比率与固定间隔程式",
            "description": "试用两台机器：按空格键或点击按钮，收集游戏分",
            "mobileTouchHint": "点击“按键”按钮。竖屏即可。每轮 75 秒，期间请让页面保持在前台，不要改变窗口。"
        },
        "approach_avoidance_zoom": {
            "displayName": "移动词语",
            "instructorName": "趋近–回避：词语缩放改编版",
            "description": "按规则用两个按键或屏幕按钮把词语拉近或推远，规则在两个环节之间会改变",
            "mobileTouchHint": "词语一出现，就点击方框下方两个动作按钮中的一个。竖屏即可；整个任务期间请一直用点击操作。"
        },
        "emotional_word_memory": {
            "displayName": "记忆一份词表",
            "instructorName": "情绪词记忆与语义关联",
            "description": "词语逐个出现，接着是一个简短的数字任务，然后输入记住的词语",
            "mobileTouchHint": "观看词语，对每个数字点击“偶数”或“奇数”，然后输入记住的词语。竖屏即可。词语和数字呈现期间，请让页面保持在前台。如果浏览器允许，屏幕会保持常亮。",
            "contentNote": "有些词语涉及危险或不愉快的感受。可以跳过本任务，也可以随时结束。"
        },
        "emotional_dot_probe": {
            "displayName": "两个词和一个圆点",
            "instructorName": "情绪点探测任务：方法演示",
            "description": "先出现两个词，再出现一个圆点：尽快判断圆点在左侧还是右侧",
            "mobileTouchHint": "圆点一出现，就点击左侧或右侧的反应区域。竖屏即可；请保持设备不动。",
            "contentNote": "有些词语涉及恐惧、冲突和疼痛。可以跳过本任务。"
        },
        "emotional_face_search": {
            "displayName": "那张脸在吗？",
            "instructorName": "情绪性视觉搜索：示意面孔",
            "description": "在多张面孔中搜索指定的面孔，判断它是否出现",
            "mobileTouchHint": "点击搜索区域下方的“出现”或“未出现”；点击面孔不起作用。竖屏即可；请把设备放平稳，不要移动。"
        },
        "four_deck_learning": {
            "displayName": "四副牌",
            "instructorName": "四副牌学习任务（IGT 教学改编版）",
            "description": "在四副牌中作选择，看看人如何从收益和损失中学习。",
            "mobileTouchHint": "点击四副牌中的一副。竖屏即可。任务约需 8–12 分钟；显示反馈时，请让页面保持在前台。"
        },
        "discrimination_generalization": {
            "displayName": "相似的图形，相似的预期",
            "instructorName": "辨别与泛化：判断相似的圆形",
            "description": "观察圆形之后出现什么，每次估计出现星星的可能性有多大",
            "mobileTouchHint": "对每个圆形，点击十一个百分比中的一个。竖屏即可。测试结束前，请让页面保持在前台，不要改变窗口大小和缩放比例；如果浏览器允许，屏幕会保持常亮。"
        },
        "retrieval_induced_forgetting": {
            "displayName": "类别与例子",
            "instructorName": "提取诱发遗忘",
            "description": "记住由类别和例子组成的词对，之后根据类别和首字母输入例子",
            "mobileTouchHint": "用屏幕键盘输入词语，按 Enter 键或点击“下一步”提交回答。竖屏即可。词对呈现期间，请让页面保持在前台。如果浏览器允许，屏幕会保持常亮。"
        },
        "paired_associate_interference": {
            "displayName": "记忆词对",
            "instructorName": "前摄干扰与倒摄干扰：A–B、A–C 词对",
            "description": "依次观看词对，然后根据第一个词输入第二个词",
            "mobileTouchHint": "先看词对，再根据第一个词输入第二个词。请竖屏握持手机。词对显示期间，让本页面保持在前台。在浏览器允许的情况下，屏幕会保持常亮。"
        },
        "psychological_refractory_period": {
            "displayName": "图形与箭头",
            "instructorName": "心理不应期（PRP）：紧接着的两个任务",
            "description": "两个符号接连出现，按正确的顺序依次作出反应。",
            "mobileTouchHint": "双手竖屏握持手机：左手拇指判断圆形或正方形，右手拇指判断箭头。"
        },
        "habituation_sensitisation": {
            "displayName": "箭头指向哪边？",
            "instructorName": "习惯化与敏感化：重复图形造成的分心",
            "description": "屏幕中央会短暂出现一个箭头：尽快判断它指向哪边。",
            "mobileTouchHint": "箭头一出现，就点击图片下方左侧或右侧的区域。可以竖屏使用，请保持设备不动。",
            "contentNote": "最后一部分中，会短暂出现几次较大的深色色块（每次只变化一次，不闪烁）。可以跳过本任务。"
        },
        "risky_lotteries": {
            "displayName": "关于金钱的决定",
            "instructorName": "风险彩票：风险规避与反射效应",
            "description": "先回答一个关于概率的问题，再在两个假想的金钱选项之间做十四次选择",
            "mobileTouchHint": "点击一个选项，再点击“保存决定”。可以竖屏使用。"
        },
        "mouselab_search": {
            "displayName": "挑选房间",
            "instructorName": "带信息搜索的多属性决策（Mouselab）",
            "description": "在几个房间之间做四次选择，房间信息要逐项打开查看",
            "mobileTouchHint": "点击灰色格子查看信息，然后选择一个房间并点击“保存选择”。请竖屏握持手机。"
        },
        "counting_bounces": {
            "displayName": "数反弹次数",
            "instructorName": "无意视盲：意外出现的十字",
            "description": "观看移动的图形，数出其中一种颜色的图形碰到边缘多少次",
            "mobileTouchHint": "注视灰色区域，在心里计数；每轮结束后输入次数。可以竖屏使用。"
        },
        "change_blindness": {
            "displayName": "哪里变了？",
            "instructorName": "变化盲视：有空屏与无空屏的闪烁范式",
            "description": "图片与改动过的版本交替出现：找出变化的地方。",
            "mobileTouchHint": "一看到变化就点击图片下方的“找到了”，然后点击变化所在的格子并确认。竖屏效果最好。",
            "contentNote": "本任务中，图片与灰色画面每秒约交替两次半，因此会闪烁。如果闪烁的图片让你不舒服，或你对闪烁的光敏感，请跳过本任务。可以随时选择“结束任务”，闪烁会立即停止。"
        },
        "oddball": {
            "displayName": "正方形还是菱形？",
            "instructorName": "Oddball 任务：少见与常见的图形",
            "description": "屏幕中央会出现一个图形：尽快判断它是正方形还是菱形。",
            "mobileTouchHint": "图形一出现，正方形就点击左侧区域，菱形就点击右侧区域。双手竖屏握持手机，两个拇指分别放在两个区域上方。"
        },
        "response_priming": {
            "displayName": "箭头与图案",
            "instructorName": "箭头反应启动：可见与被掩蔽的启动刺激",
            "description": "先短暂闪过一个小箭头，接着出现一个大箭头：尽快判断大箭头指向哪边。",
            "mobileTouchHint": "大箭头一出现，就点击图片下方左侧或右侧的区域。请一直注视屏幕中央。竖屏即可，请保持设备不动。"
        },
        "prior_entry": {
            "displayName": "先后还是同时？",
            "instructorName": "优先进入效应：时序判断与同时性判断",
            "description": "两个图形相继或同时出现：判断哪个先出现，或者两个是否同时出现。",
            "mobileTouchHint": "竖屏握稳手机，点击方框下方的两个区域。"
        },
        "wason_selection": {
            "displayName": "四张卡片，一条规则",
            "instructorName": "Wason 选择任务：字母规则与饮料规则",
            "description": "两条规则，每条配四张卡片：必须翻开哪些卡片？",
            "mobileTouchHint": "点击要选择的卡片，再点击“保存选择”。竖屏即可。"
        },
        "rapid_visual_processing": {
            "displayName": "快速视觉信息加工",
            "description": "在快速呈现的数字流中监测目标序列",
            "mobileTouchHint": "横屏时使用屏幕左右两侧的按钮，或使用说明中列出的键盘按键。"
        },
        "symbol_digit_substitution": {
            "displayName": "符号–数字替换",
            "description": "对照表始终可见时的加工速度",
            "mobileTouchHint": "请竖屏握持手机，让对照表保持可见，并使用符号下方的屏幕数字键 1–4。"
        },
        "trail_making": {
            "displayName": "连线任务",
            "description": "按顺序进行视觉搜索，并在两类项目之间交替切换",
            "mobileTouchHint": "直接在图上点击，按要求的顺序连接各个圆圈。用手机时，竖屏效果最好。"
        },
        "card_sorting": {
            "displayName": "卡片分类任务",
            "description": "只凭反馈，按隐藏的规则给图片卡片分类（依据 Grant & Berg, 1948）",
            "mobileTouchHint": "点击四张模板卡中的一张，给卡片归类。横屏、竖屏均可。"
        },
        "snarc": {
            "displayName": "偶数还是奇数？",
            "instructorName": "SNARC 效应：奇偶判断中的数字与空间",
            "description": "数字逐个出现：尽快判断每个数字是偶数还是奇数。",
            "mobileTouchHint": "双手竖屏握持手机：左手拇指点击左侧区域，右手拇指点击右侧区域。"
        },
        "visual_foraging": {
            "displayName": "收集目标",
            "instructorName": "视觉觅食",
            "description": "画面上有许多彩色图形，尽快点击所有目标。",
            "mobileTouchHint": "用一个手指点击每个目标一次；每个部分之前会显示哪些图形是目标。请竖屏握持手机，整个画面必须完整可见。"
        }
    },
    "distributions": {
        "Stroop Effect (ms)": "Stroop 效应（ms）",
        "Flanker Effect (ms)": "Flanker 效应（ms）",
        "Gap Effect (ms/item)": "斜率差（ms/项目）",
        "Simon Effect (ms)": "Simon 效应（ms）",
        "Cueing Effect (ms)": "线索效应（ms）",
        "Frequent-Quarter Advantage, Part 1 (ms)": "高频象限优势，第 1 部分（ms）",
        "Capacity K": "容量 K",
        "Sensitivity d'": "辨别力 d′",
        "Blink Magnitude (%)": "瞬脱量（%）",
        "Sensitivity Slope": "辨别力斜率",
        "Global Precedence (ms)": "整体优先效应（ms）",
        "Mean Span": "平均广度",
        "Rotation Slope (ms/deg)": "旋转斜率（ms/度）",
        "IOR Effect (ms)": "IOR 效应（ms）",
        "Switch Cost (ms)": "切换代价（ms）",
        "d-prime": "d′",
        "Illusion Strength (%)": "错觉强度（%）",
        "Approx. SSRT (ms)": "SSRT 估计值（ms）",
        "Conflict Cost (ms)": "冲突代价（ms）",
        "Forward Span": "顺背广度",
        "Disruption Cost (ms)": "打乱代价（ms）",
        "Negative Priming (ms)": "负启动（ms）",
        "Spatial Effect (ms)": "空间效应（ms）",
        "Choice Cost (ms)": "选择代价（ms）",
        "Quality Cost (ms)": "模糊代价（ms）",
        "Name Cost (ms)": "名称代价（ms）",
        "Mixed Cost (ms)": "混合代价（ms）",
        "Lapses (RT ≥ 500 ms)": "注意失误（反应时 ≥ 500 ms）",
        "Redundancy Gain (ms)": "冗余增益（ms）",
        "Equivalence delay": "等值延迟",
        "Contingency effect": "相倚效应",
        "Words recalled (%)": "回忆出的词（%）",
        "Priming effect": "启动效应",
        "Risky option chosen (%)": "选择风险方案的比例（%）",
        "Valid estimates (of 4)": "有效估计（共 4 个）",
        "Valid answers (of 4)": "有效回答（共 4 个）",
        "Evaluative priming effect": "评价性启动效应",
        "Rating difference, large minus small (pts)": "评定差值，大字减小字（百分点）",
        "Additional deviation with 6 colours (°)": "6 种颜色时增加的偏差（°）",
        "D score": "D 分数",
        "Truth effect, false statements: repeated − new (scale points)": "真相错觉效应，假陈述：重复 − 新（量表分）",
        "Correct answers, mean of the six contrast levels (%)": "正确率，六个对比度水平的平均数（%）",
        "Difference in pleasant judgements: positive − negative photo (points)": "判断为愉快的比例之差：积极照片 − 消极照片（百分点）",
        "Theme words judged seen: theme studied − not studied (points)": "主题词判断为“看到了”：主题学过 − 未学过（百分点）",
        "Advantage of the immediate cue (points)": "即时线索的优势（百分点）",
        "Untrained inner pairs: accuracy of students who reached the learning criterion (%)": "未训练的内部名字对：达到学习标准的学生的正确率（%）",
        "Valid pairs (of 4)": "有效配对数（共 4 对）",
        "Classic pattern A and D among persons with two strict choices (%)": "两次都作出明确选择的人中，经典组合 A 和 D 的比例（%）",
        "Persons with at least one directed cycle (among those with a decidable triad, %)": "至少有一个有向循环的人（占有可判定三元组者的比例，%）",
        "Liking difference: 8 − 0 previous presentations (scale points)": "喜好程度之差：先前呈现 8 次 − 0 次（量表分）",
        "Momentary self-rating (1–7)": "此刻的自我评定（1–7）",
        "Masking effect: unmasked minus ISI 0 (points)": "掩蔽效应：无掩蔽 − ISI 0（百分点）",
        "Signed deviation from the true middle (% of line length)": "与真正中点的带符号偏差（占线段长度，%）",
        "Choice of the more frequent category: block 4 − block 1 (points)": "选择较常见类别的比例：区组 4 − 区组 1（百分点）",
        "Change in the pleasantly minus the unpleasantly paired names (scale points)": "评定变化：与愉快词配对的名字 − 与不愉快词配对的名字（量表分）",
        "False recognitions: office-typical − unusual missing objects (points)": "错误再认：未出现的办公室常见物品 − 未出现的不寻常物品（百分点）",
        "Price in euros given (%)": "给出欧元价格的比例（%）",
        "Hit share (mean of both fields, %)": "找到目标的比例（两个区域的平均数，%）",
        "Negative minus neutral words (ms)": "消极词 − 中性词（ms）",
        "Negative minus neutral at Lag 3 (second word given a correct first word, points)": "Lag 3 时消极 − 中性（第一个词正确时的第二个词，百分点）",
        "Additional time for rare combinations (ms)": "少见组合多用的时间（ms）",
        "Expectancy difference CS+ − CS−, trials 17–32 (points)": "预期差值 CS+ − CS−，试次 17–32（百分点）",
        "FR − FI press rate (presses per minute)": "按键频率 FR − FI（次/分钟）",
        "Mapping difference: non-matching − matching rule (ms)": "两种规则的差值：不匹配规则 − 匹配规则（ms）",
        "Negative minus tool words, recalled (points)": "消极词 − 工具词，回忆率（百分点）",
        "Difference: dot at the neutral word minus dot at the emotional word (ms)": "差值：圆点在中性词位置 − 在情绪词位置（ms）",
        "Search difference friendly − angry, mean of 4 and 8 faces (ms)": "搜索差值：友善 − 愤怒，4 张和 8 张面孔的平均数（ms）",
        "Choices from C and D: block 5 − block 1 (percentage points)": "选择 C 和 D 的比例：区组 5 − 区组 1（百分点）",
        "Transfer: near minus far new circle sizes (points)": "迁移：较近的新尺寸 − 较远的新尺寸（百分点）",
        "Comparison words minus unpractised words of practised categories, recalled (points)": "对照词 − 已练习类别中未练习的词，回忆率（百分点）",
        "Retroactive interference: list 1 only minus both lists (points)": "倒摄干扰：仅词表 1 − 两份词表都有（百分点）",
        "PRP effect: arrow at 50 ms minus at 950 ms (ms)": "PRP 效应：箭头，间隔 50 ms − 950 ms（ms）",
        "Decrease in slowing, section 1 − 4 (ms)": "减慢量的下降，环节 1 − 4（ms）",
        "Lottery chosen: losses minus gains (points)": "选择彩票：损失 − 收益（百分点）",
        "Share of fields opened: 5 rooms minus 2 rooms (percentage points)": "打开格子的比例：5 个房间 − 2 个房间（百分点）",
        "Cross noticed (%)": "注意到十字（%）",
        "Search time with minus without the blank (s)": "搜索时间：有空屏 − 无空屏（秒）",
        "Rare minus frequent shape (ms)": "少见图形 − 常见图形（ms）",
        "Priming effect, pattern with the large arrow: opposite minus same direction (ms)": "启动效应，图案与大箭头同时出现：方向相反 − 方向相同（ms）",
        "Shift towards the marked shape in the order judgment (ms)": "时序判断中偏向被标记图形的偏移量（ms）",
        "Letter rule solved (%)": "字母规则答对的比例（%）",
        "Median RT (ms)": "反应时中位数（ms）",
        "Total Errors": "错误总数",
        "SNARC slope (ms per number step)": "SNARC 斜率（数字每增加 1 的变化，ms）",
        "Runs per field: feature minus conjunction": "每个画面的游程数：特征 − 联合"
    },
    "configLabels": {
        "Total Trials": "试次总数",
        "Timeout (ms)": "时限（ms）",
        "Practice Trials": "练习试次",
        "Reps / Cell": "每单元重复次数",
        "Cue-Target SOA (ms)": "线索–目标 SOA（ms）",
        "Valid Cues (%)": "有效线索比例（%）",
        "Cue Type": "线索类型",
        "Reps / Condition": "每条件重复次数",
        "Training Blocks": "训练区组",
        "Test Blocks": "测试区组",
        "Frequent Quarter / 24": "高频象限 / 24",
        "Letters / Quarter": "每象限字母数",
        "L Offset": "L 的偏移量",
        "Error Feedback": "错误反馈",
        "Confidence Question": "把握程度问题",
        "Reps / Set Size": "每种项目数的重复次数",
        "Signal Strength": "信号强度",
        "Trials / Lag": "每个 Lag 的试次数",
        "RSVP Rate (ms)": "RSVP 速率（ms）",
        "Trials / Coherence": "每种相干性的试次数",
        "Response Timeout (ms)": "反应时限（ms）",
        "N Level": "N 值",
        "Trials / Offset": "每种长度差的试次数",
        "Stop Trials (%)": "停止试次比例（%）",
        "Initial SSD (ms)": "初始 SSD（ms）",
        "Go Timeout (ms)": "Go 时限（ms）",
        "Trials / Cell": "每单元试次数",
        "Sequences / Length": "每种长度的序列数",
        "Forward Block": "顺背区组",
        "Backward Block": "倒背区组",
        "Forward: Longest Sequence": "顺背：最长序列",
        "Backward: Longest Sequence": "倒背：最长序列",
        "Response Time (ms)": "输入时间（ms）",
        "Block Order": "区组顺序",
        "Sequence Repetitions": "序列重复次数",
        "Simple Trials": "简单反应试次",
        "Go/No-Go Trials": "Go / No-Go 试次",
        "Choice Trials": "选择反应试次",
        "Heart Trials": "爱心试次",
        "Flower Trials": "花朵试次",
        "Mixed Trials": "混合试次",
        "Min Delay (ms)": "最短延迟（ms）",
        "Max Delay (ms)": "最长延迟（ms）",
        "Trials / Side": "每侧试次数",
        "Catch Trials": "空白试次",
        "Preview (ms)": "白色预呈现（ms）",
        "Lists": "词表数",
        "Recall Time (s)": "回忆时间（秒）",
        "Filler Task": "填充任务",
        "Larger memory load (colours)": "较大的记忆项目数（颜色）",
        "Response Window (s)": "回答时限（秒）",
        "Field Duration (ms)": "字母阵列呈现时间（ms）",
        "Answer Time (s)": "回答时限（秒）",
        "Letters per Row": "每行字母数",
        "Marking": "标记方式",
        "Field Format": "区域版式",
        "Stimulus Set": "刺激材料",
        "Digit Rate (ms)": "数字呈现间隔（ms）",
        "Part Timeout (ms)": "每部分的时限（ms）",
        "Practice Circles": "练习圆圈数",
        "Correct in a Row": "连续正确次数",
        "Max Cards": "卡片数上限",
        "Fields per Part": "每部分的画面数"
    },
    "configDescriptions": {
        "Unscored warm-up trials shown before the main block.": "正式区组之前的热身试次，不计入结果。",
        "From the onset of the cue to the target. Peripheral flash (lasts 100 ms): 100 to 1,000 ms, 150 by default; short values (100-200) show exogenous facilitation, long ones let inhibition of return set in. Central arrow (stays until the answer): 300 to 1,000 ms, 500 by default, because an arrow needs about 300 ms for its full effect.": "从线索出现到目标出现的时间。外周闪光（持续 100 毫秒）：100 到 1,000 毫秒，默认 150；较短的值（100–200）会显示外源性易化，较长的值会引起返回抑制。中央箭头（一直显示到作出反应）：300 到 1,000 毫秒，默认 500，因为箭头约需 300 毫秒才能充分起作用。",
        "Share of the directional cues that point to the target's box; 50 = a non-predictive cue. With the peripheral flash one trial in five has a neutral cue (both boxes flash); the central arrow has no neutral trials.": "有方向的线索中，指向目标所在方框的比例；50 = 无预测性的线索。使用外周闪光时，每五个试次中有一个是中性线索（两个方框都闪一下）；中央箭头没有中性试次。",
        "Peripheral (flash): before the target one box flashes for 100 ms, or both boxes (one trial in five, neutral). Central (arrow): the cross in the center turns into an arrow that points to one box and stays until the answer; there are no neutral trials. Switching the cue type also switches Total Trials (48 or 64) and the SOA (150 or 500 ms) to the other type's default unless you changed them; an SOA below the central minimum of 300 ms is raised to 300. A session with the arrow is a variant of its own and is not published in the rankings.": "外周（闪光）：目标出现前，一个方框闪一下，持续 100 毫秒，或两个方框都闪一下（每五个试次中有一个，中性）。中央（箭头）：中央的十字变成箭头，指向其中一个方框，并一直显示到作出反应；没有中性试次。切换线索类型时，“试次总数”（48 或 64）和 SOA（150 或 500 毫秒）也会换成另一类型的默认值，已手动改过的除外；如果 SOA 低于中央线索的下限 300 毫秒，会提高到 300。使用箭头的场次属于单独的一种设置，不在排行中发布。",
        "Blocks of 24 trials in which the T appears in one quarter more often (4 = 96 trials).": "T 在某一象限出现得更多的区组，每个 24 个试次（4 = 96 个试次）。",
        "Blocks of 24 trials after training with every quarter equally likely; 0 = no test part.": "训练之后的区组，每个 24 个试次，T 在各象限出现的概率相同；0 = 没有测试部分。",
        "Targets in the frequent quarter per block of 24: 6, 9, 12, 15 or 18 (6 = no bias). Other values are rounded to a multiple of 3.": "每个区组的 24 个试次中，目标出现在高频象限的次数：6、9、12、15 或 18（6 = 没有偏向）。其他数值取整为 3 的倍数。",
        "Letters in each quarter of the display (3 = 12 letters).": "画面中每个象限的字母数（3 = 12 个字母）。",
        "Distance of each L's joint from the end of its bar, in 24ths of the letter size (0 = plain L; higher = more T-like, harder search).": "每个 L 的两笔连接处到横笔末端的距离，以字母大小的 1/24 为单位（0 = 普通的 L；数值越大越像 T，搜索越难）。",
        "After errors: 'Wrong' or 'Too slow' after errors in the scored trials. Practice only: feedback in the practice trials only.": "出错后：正式试次出错后显示“错误”或“太慢了”。仅练习：只在练习试次中给出反馈。",
        "Ask: after the final question, ask how sure the student is. Skip: leave this question out.": "询问：在最后一个问题之后，询问学生的把握程度。跳过：不提这个问题。",
        "The mean interval from the onset of the flash to the target; every trial varies it by up to 100 ms either way. Inhibition of return needs about 300 ms or more; 1.0 used 500 to 700.": "从闪光出现到目标出现的平均间隔；各试次在此基础上最多增减 100 毫秒。返回抑制约需 300 毫秒或更长；1.0 版使用的是 500 到 700。",
        "Two per length: two different sequences at every length; a length counts with at least one correct sequence, and a direction ends after two misses at one length (new, in testing). One per length (older): the previous protocol, unchanged (one sequence per length from 3 to 7 digits, forward first); of the settings below only the response time applies, and its results are kept apart.": "每种长度两个：每种长度有两个不同的序列；至少一个序列正确，这一长度就算通过；同一长度错两次，这一方向就结束（新版，测试中）。每种长度一个（旧版）：沿用以前的程序，没有改动（3 到 7 位数字，每种长度一个序列，先顺背）；下面的设置中只有输入时间起作用，结果单独统计。",
        "Included: sequences repeated in the same order. Left out: a shorter session without this direction. One of the two blocks always stays included.": "包含：按原顺序复述序列。不包含：没有这一方向，场次更短。两个区组中始终至少保留一个。",
        "Included: sequences repeated in reverse order. Left out: a shorter session without this direction. One of the two blocks always stays included.": "包含：按相反顺序复述序列。不包含：没有这一方向，场次更短。两个区组中始终至少保留一个。",
        "Forward sequences grow from 3 digits up to this length (7, 8 or 9).": "顺背序列从 3 位数字逐步增加到这一长度（7、8 或 9）。",
        "Backward sequences grow from 2 digits up to this length (6, 7 or 8).": "倒背序列从 2 位数字逐步增加到这一长度（6、7 或 8）。",
        "Time to enter a sequence: 15 s by default, 12 to 20 s as a marked adaptation; what is typed when it runs out is scored.": "输入一个序列的时间：默认 15 秒，也可设为 12 到 20 秒，并标注为改动过的设置；时间用完时，已输入的内容计入结果。",
        "Balanced: across the class, forward first for every second student. Forward first or Backward first: the same order for everyone.": "平衡：全班每两名学生中有一名先做顺背。先顺背或先倒背：所有人的顺序相同。",
        "Unscored warm-up trials shown before each of the three blocks (this many per block).": "三个区组开始前各有几个热身试次，不计入结果（此处设置每个区组的个数）。",
        "Trials with a dot on the left and with a dot on the right; trials with dots on both sides are twice that, so one and two dots are shown equally often (16 = 64 trials with a dot).": "圆点在左侧和在右侧的试次各有这么多个；两侧都有圆点的试次是这个数的两倍，因此一个圆点和两个圆点出现的次数相同（16 = 64 个有圆点的试次）。",
        "Trials without a dot; a response there counts as a false alarm. 0 = none.": "没有圆点的试次；此时作出反应计为虚报。0 = 无。",
        "The string appears in white this long before its colour; the reaction time counts from the colour. 0 = coloured at once (the classic procedure).": "字符串先以白色呈现这么长时间，再变成彩色；反应时从变色时开始计算。0 = 一出现就是彩色（经典程序）。",
        "Two lists of 15 words are the standard; one list saves about 85 seconds and gives a coarser personal curve.": "默认使用两份词表，每份 15 个词；只用一份词表可节省约 85 秒，但个人曲线会更粗略。",
        "Free recall after each list. 60 s is the standard; 45 s changes the recall conditions and should be reported as such.": "每份词表之后自由回忆。默认 60 秒；改为 45 秒会改变回忆条件，报告结果时应注明。",
        "30 s of counting backwards in threes between the last word and the recall (Glanzer & Cunitz, 1966). None: the standard. Every student: everyone counts. Half of the class: assigned at random, so the dashboard compares both curves. A session with the filler task is a variant of its own and is not published in the rankings.": "最后一个词出现后，先倒着数数 30 秒，每次减三，然后再回忆（Glanzer & Cunitz, 1966）。无：默认设置。全体学生：所有人都数数。一半学生：随机分配，控制台会比较两条曲线。带填充任务的场次属于单独的一种设置，不在排行中发布。",
        "Free recall after the 24 words. 60 s is the standard; 45 s is a marked variant with its own task version, kept apart from 60-s sessions (not published in the rankings).": "24 个词之后自由回忆。默认 60 秒；45 秒是带标记的另一种设置，有单独的任务版本，与 60 秒的场次分开（不在排行中发布）。",
        "Every run compares two colours with a larger number of colours. 6 is the standard. With 4 the task is less frustrating and should still show a clear difference to two colours. A session with 4 is evaluated on its own and is not listed in the rankings.": "每次实验都比较两种颜色和更多种颜色。默认为 6 种。设为 4 种时，任务不那么让人受挫，与两种颜色相比应当仍有明显差异。使用 4 种颜色的场次单独分析，不列入排行。",
        "Time for each recognition answer. 6 s is the standard; 10 s is an accessible mode with its own task version: its results and its duration are labelled and never pooled with 6-s sessions (not published in the rankings).": "每次再认判断的回答时间。默认为 6 秒；10 秒是无障碍模式，使用单独的任务版本：其结果和时长会单独标明，不会与 6 秒的场次合并（不在排行中发布）。",
        "How long the letter field stays on screen, in whole frames. 50 ms is the classic procedure; a longer field makes the task easier but measures less of the brief visual store (iconic memory). A longer field makes the session a variant with its own version (not published in the rankings).": "字母阵列在屏幕上显示多久，以整帧计。50 毫秒是经典做法；时间越长，任务越容易，但所测到的短暂视觉存储（图像记忆）成分越少。延长时间后，该场次属于变式，使用单独的版本（不在排行中发布）。",
        "Time to enter and confirm the marked row. 8 s is the standard; 12 or 16 s help when students enter the letters on a phone. A longer time makes the session a variant with its own version (not published in the rankings).": "输入并确认箭头所指一行的时间。默认为 8 秒；学生用手机输入字母时，可设为 12 或 16 秒。延长时间后，该场次属于变式，使用单独的版本（不在排行中发布）。",
        "3 × 4 field: 3 rows of 4 letters (the standard). 3 × 3 field: 3 rows of 3 letters, an easier field with fewer letters to hold. The letter pad keeps its 18 letters. Any setting other than the standard makes the session a variant with its own version (not published in the rankings).": "3 × 4 阵列：3 行，每行 4 个字母（默认）。3 × 3 阵列：3 行，每行 3 个字母，要记的字母较少，更容易。字母键盘始终有 18 个字母。使用非默认设置时，该场次属于变式，使用单独的版本（不在排行中发布）。",
        "Movable marker: the first tap or click on the line places a marker; students can drag it or tap again to move it and then choose “Confirm” (version 1.1, the default). First tap counts: the first tap or click counts and cannot be corrected (the original version 1.0).": "可移动标记：在线段上第一次点击时出现一个标记，学生可以拖动标记，或再次点击来移动它，然后选择“确认”（版本 1.1，默认）。以首次点击为准：第一次点击即为回答，不能更改（最初的版本 1.0）。",
        "Tall field: 6 × 10 circles (the default). Wide field: 10 × 6 circles, the same 60 circles, the left half columns 1–5, the right half columns 6–10; on a phone it needs landscape.": "竖向区域：6 × 10 个圆圈（默认）。横向区域：10 × 6 个圆圈，仍是同样的 60 个圆圈，左半部分为第 1–5 列，右半部分为第 6–10 列；在手机上需要横屏。",
        "Targets open at the top: the circles open at the top, among circles open at the bottom and closed ones (the default). Targets closed: the closed circles, among circles open on the left or on the right (an object-based variant after the Broken Hearts test of the Oxford Cognitive Screen).": "目标缺口朝上：目标是缺口朝上的圆圈，其余为缺口朝下的圆圈和封闭的圆圈（默认）。目标封闭：目标是封闭的圆圈，其余为缺口朝左或朝右的圆圈（基于客体的变式，依据 Oxford Cognitive Screen 中的 Broken Hearts 测验）。",
        "Circles on a short unscored practice board before each part: 4, 6 or 8. No practice board: each part starts with its scored board.": "每个部分之前有一张不计入结果的小练习图，这里设置图上的圆圈数：4、6 或 8。选择无练习图时，每个部分直接从计入结果的图开始。",
        "Correct sorts in a row that complete a category; then the rule changes without warning. 6 is a pragmatic lecture choice after Nelson (1976); the standard test uses 10.": "连续正确达到这一次数，就完成一个分类，随后规则会改变，且不作提示。6 是参照 Nelson（1976）为课堂使用作出的实用选择；标准测验为 10。",
        "The task ends after 6 categories or after this many cards, whichever comes first. A value too small for 6 categories is raised automatically.": "完成 6 个分类或用完这一数量的卡片后，任务结束，以先达到者为准。数值太小、不足以完成 6 个分类时，会自动调高。",
        "After this long without an answer the next card appears. That counts as no response, not as an error, and the clock pauses while the page is in the background.": "超过这一时间没有回答，就出现下一张卡片。这算作未回答，不算错误；页面在后台时停止计时。",
        "Unscored warm-up with cards identical to a key card; it gives away no sorting rule.": "不计入结果的热身，所用卡片与某张模板卡完全相同，不会透露分类规则。",
        "The scored fields in each of the two parts (feature and conjunction). Each part also has a practice field, and a field ended by a wrong press is replaced, at most twice per part. 4 fields per part take about 3 minutes, 10 about 6.": "两个部分（特征与联合）各自计入结果的画面数。每个部分另有一个练习画面；因点错而结束的画面会换新的重做，每部分最多两次。每部分 4 个画面约需 3 分钟，10 个约需 6 分钟。"
    },
    "buttonLabels": {
        "Red": "红色",
        "Blue": "蓝色",
        "Left": "左",
        "Right": "右",
        "Target Left": "目标在左",
        "Target Right": "目标在右",
        "Left / Blue": "左 / 蓝色",
        "Right / Green": "右 / 绿色",
        "Up": "上",
        "Down": "下",
        "Absent": "未出现",
        "Present": "出现",
        "Stem Left": "底端朝左",
        "Stem Right": "底端朝右",
        "Same": "相同",
        "Different": "不同",
        "Noise": "噪声",
        "Signal": "信号",
        "H": "H",
        "S": "S",
        "Normal": "正常",
        "Mirror": "镜像",
        "Vowel / Odd": "元音 / 奇数",
        "Consonant / Even": "辅音 / 偶数",
        "No Match": "不匹配",
        "Match": "匹配",
        "Left Longer": "左边更长",
        "Right Longer": "右边更长",
        "Lane 1": "位置 1",
        "Lane 2": "位置 2",
        "Lane 3": "位置 3",
        "Lane 4": "位置 4",
        "Odd": "奇数",
        "Even": "偶数",
        "Go / Right": "Go / 右",
        "Respond": "反应",
        "Word": "词",
        "Nonword": "非词",
        "Positive": "积极",
        "Negative": "消极"
    },
    "configOptions": {
        "Peripheral (flash)": "外周（闪光）",
        "Central (arrow)": "中央（箭头）",
        "Practice only": "仅练习",
        "After errors": "出错后",
        "Skip": "跳过",
        "Ask": "询问",
        "One per length (older)": "每种长度一个（旧版）",
        "Two per length": "每种长度两个",
        "Left out": "不包含",
        "Included": "包含",
        "Balanced": "平衡",
        "Forward first": "先顺背",
        "Backward first": "先倒背",
        "None": "无",
        "Every student": "全体学生",
        "Half of the class": "一半学生",
        "3 × 3 field": "3 × 3 阵列",
        "3 × 4 field": "3 × 4 阵列",
        "First tap counts": "以首次点击为准",
        "Movable marker": "可移动标记",
        "Tall field": "竖向区域",
        "Wide field": "横向区域",
        "Targets open at the top": "目标缺口朝上",
        "Targets closed": "目标封闭",
        "No practice board": "无练习图",
        "Four circles": "四个圆圈",
        "Six circles": "六个圆圈",
        "Eight circles": "八个圆圈"
    },
    "library": {
        "stroop_short": {
            "studentAction": "学生判断字体颜色，忽略字义。",
            "principle": "自动化加工，以及相互竞争的刺激维度之间的冲突。",
            "projectorOutput": "一致条件与不一致条件的反应时中位数，以及以毫秒表示的 Stroop 效应。",
            "lectureHallFit": "简短、经典，即使课堂数据波动较大，效应也很稳健。",
            "resultHint": "Stroop 效应是不一致条件反应时减去一致条件反应时，也就是字义与字体颜色不同时，判断颜色要多花的时间。用按键反应的实验室研究通常得到 50 到 100 毫秒；课堂上的简短实验往往得到较小的数值。数值越大，自动读字造成的干扰越强。"
        },
        "flanker": {
            "studentAction": "学生判断中间箭头的方向，忽略两侧的箭头。",
            "principle": "反应冲突下的选择性注意。",
            "projectorOutput": "一致条件与不一致条件的反应时，以及 Flanker 效应。",
            "lectureHallFit": "操作简单，节奏快，干扰效应稳定可靠。",
            "resultHint": "Flanker 效应是不一致条件反应时减去一致条件反应时，表示两侧箭头与中间的目标箭头方向相反时，反应慢了多少。通常是正值（实验室研究和在线研究中多为 25 到 50 毫秒）；数值越大，两侧的无关箭头越难忽略。"
        },
        "simon": {
            "studentAction": "学生根据相关特征作出反应，忽略刺激的位置。",
            "principle": "刺激–反应相容性，以及无关的空间位置引起的自动激活。",
            "projectorOutput": "位置对应与不对应时的反应时，以及 Simon 效应。",
            "lectureHallFit": "简短，效应明显，便于与 Stroop 任务或 Flanker 任务比较。",
            "resultHint": "Simon 效应是不一致条件反应时减去一致条件反应时：圆形出现在正确反应键的对侧时，反应会变慢，尽管位置与任务无关。通常是不大的正值，因为位置会自动启动同侧的反应。"
        },
        "negative_priming": {
            "studentAction": "试次两两相连，学生在其中忽略一个项目，对另一个项目作出反应。",
            "principle": "被忽略的信息也可能在随后留下可测量的代价。",
            "projectorOutput": "忽略重复试次与控制试次的反应时之差。",
            "lectureHallFit": "适合以选择性注意的后果为主题的课。",
            "resultHint": "负启动是负启动试次反应时减去控制试次反应时。如果当前的目标数字正是上一试次中被忽略的干扰项，反应通常会稍慢一些（不大的正值），因为对它的加工刚刚受到了抑制。"
        },
        "task_switching": {
            "studentAction": "学生在两种简单的分类规则之间切换。",
            "principle": "任务定势的惯性与认知灵活性。",
            "projectorOutput": "重复试次和切换试次的反应时中位数，以及切换代价。",
            "lectureHallFit": "学生能直接感受到切换代价，这一效应也容易展开讨论。",
            "resultHint": "切换代价是切换试次反应时减去重复试次反应时，也就是规则（字母任务或数字任务）与上一试次不同时要多花的时间。通常是明显的正值（往往为 100 到 300 毫秒），反映了重新调整任务定势所需的时间。"
        },
        "stop_signal": {
            "studentAction": "学生快速作出 Go 反应，出现停止信号时则尽量抑制反应。",
            "principle": "由停止信号触发的反应抑制，以及无法直接观察的停止速度。",
            "projectorOutput": "Go 反应时、成功停止率和 SSRT 估计值。",
            "lectureHallFit": "概念内容丰富；只要讲解清楚，时长也适合课堂。",
            "resultHint": "SSRT 估计值表示取消一个已经启动的反应大约需要多长时间（Go 反应时减去平均 SSD）；通常约为 200 到 280 毫秒，数值越小，抑制越快。成功停止率接近 50% 是正常的，因为停止信号延迟会随表现调整。"
        },
        "posner_cueing": {
            "studentAction": "空间线索出现之后，屏幕上出现一个三角形，学生判断它的尖端朝上还是朝下。线索是外周闪光（有效、无效或中性）；通过设置“线索类型”，也可以改为中央箭头（有效或无效）。",
            "principle": "注意定向与线索有效性。",
            "projectorOutput": "有效线索与无效线索条件的反应时中位数，以及线索效应。",
            "lectureHallFit": "操作简单，在注意理论中居于核心地位，当堂就能讲清楚。线索是目标出现之前的外周闪光（SOA 默认 150 ms，可在 100 到 1,000 ms 之间调整），能预测目标的位置（默认有 75% 的方向性线索是有效线索；最低可调到 50%，即无预测性的线索）。因此在默认设置下，线索位置上的优势既来自外源性注意捕获，也来自主动定向。自 1.1 版起，学生判断的是目标的形状（尖端朝上或朝下的三角形），不再判断它的位置：位置反应会把线索效应与反应启动混在一起（闪光会启动同侧的反应），辨别反应则不会。“返回抑制（IOR）”任务使用同样的画面，但闪光没有预测性，延迟也更长，优势在那里会变成代价。自 1.2 版起，可以通过设置“线索类型”把闪光换成中央箭头（内源性定向）：十字变成指向其中一个方框的箭头，一直保留到作出反应为止；没有中性试次（默认 64 个试次，有效线索为 75% 时，有效 48 个，无效 16 个），SOA 默认 500 毫秒（300 到 1,000 ms；箭头大约需要 300 ms 才能充分发挥作用，Chica et al., 2014）。任务说明会讲明规则（75% 时：4 个试次中有 3 个，箭头指向三角形所在的方框），因为不讲明的话，有些人不会表现出效应（Chica et al., 2014）。在中央线索 75% 有效、采用辨别反应、SOA 不短于 500 毫秒时，Chica 等人（2014）报告的平均效应约为 30 毫秒（他们把箭头、面孔和对称符号合并为中央线索；差值的标准差为 44 ms），所以学生个人的数值差别很大，可靠的是全班的数值。箭头即使什么也不预测，也会让注意稍稍转移（Tipples, 2002：16 到 19 ms；Ristic, Friesen & Kingstone, 2002：约 22 ms），所以箭头的效应主要来自主动定向，但并不完全如此；与闪光不同，它在长 SOA 下不会转为返回抑制（Chica et al., 2014）。箭头是有单独版本号的变式：它的结果不与闪光的结果一起排行或比较。",
            "resultHint": "线索效应是无效线索反应时减去有效线索反应时（均为中位数）。正值说明注意跟随了闪光：目标出现在线索所示的位置时，辨认得更快；误导性的线索则会多花时间。通常约为 20 到 50 毫秒。",
            "variantResultHint": "线索效应是无效线索反应时减去有效线索反应时（均为中位数）。正值说明注意跟随了箭头：目标出现在箭头所指的方框里时，辨认得更快；误导性的箭头则会多花时间。如果中央线索在 75% 的试次中指向正确的方框，任务像这里一样是辨别任务，线索与目标之间至少间隔 500 毫秒，平均效应约为 30 毫秒（Chica et al., 2014）；箭头指对的次数越少，效应越小。个人结果的差别很大。"
        },
        "attentional_network": {
            "studentAction": "学生判断目标的方向；线索用来操纵警觉和定向，两侧的箭头用来操纵冲突。",
            "principle": "注意由多个成分组成，而不是单一的能力。",
            "projectorOutput": "警觉带来的增益、定向带来的增益，以及冲突代价。",
            "lectureHallFit": "内容密集但效率高，适合把注意的各个方面放在一起讲的课。",
            "resultHint": "警觉、定向和冲突都是反应时之差，分别对应三个注意网络：警示线索加快反应（警觉），空间线索带来额外的帮助（定向），方向不一致的两侧箭头使反应变慢（冲突）。三个数值通常都是正值，其中冲突最大。"
        },
        "attentional_blink": {
            "studentAction": "学生在快速变换的视觉序列中找出两个目标。",
            "principle": "快速序列视觉呈现（RSVP）中注意的时间限制。",
            "projectorOutput": "各 Lag 的 T2 正确率，以及瞬脱量。",
            "lectureHallFit": "画面给人印象深刻；以注意的时间限制为主题时，理论内容也很丰富。",
            "resultHint": "瞬脱量是 Lag 8 的 T2 正确率减去 Lag 2 的 T2 正确率（只计 T1 正确的试次）。第二个目标通常在 Lag 2 时看漏，到 Lag 8 时又能看到，所以明显的正值就是经典的注意瞬脱。T1 识别率表示能否稳定地看到第一个目标。"
        },
        "inhibition_of_return": {
            "studentAction": "先出现无预测性的闪光，经过较长的线索–目标间隔后出现一个三角形，学生判断它的尖端朝上还是朝下。",
            "principle": "随着时间推移，注意定向可能反转为抑制。",
            "projectorOutput": "长间隔下的线索代价，以及 IOR 效应。",
            "lectureHallFit": "最好安排在学生已经熟悉基本线索效应之后的课上。画面与 Posner 线索任务相同，但闪光没有预测性（目标在一半的试次中出现在闪光一侧），线索–目标间隔也更长（默认平均 600 ms，各试次最多上下浮动 100 ms；可在 300 到 1,500 ms 之间调整）：这时注意已经离开闪光的位置，对该位置的反应反而更慢。自 1.1 版起，学生判断的是目标的形状（尖端朝上或朝下的三角形），不再判断它的位置，与 Posner 线索任务 1.1 版相同：位置反应会把线索效应与反应启动混在一起，辨别反应则不会。",
            "resultHint": "IOR 的数值是线索位置反应时减去非线索位置反应时（均为中位数）。这里的线索–目标间隔较长，预期得到正值：对刚才闪光的位置反应更慢，因为注意返回那里会受到抑制。这与线索在早期带来的优势正好相反。"
        },
        "visual_search_2afc": {
            "studentAction": "学生在容易和困难的搜索条件下找出目标的位置。",
            "principle": "搜索效率，以及项目数效应的逻辑。",
            "projectorOutput": "搜索斜率（屏幕上每个项目对应的毫秒数），以及联合搜索与特征搜索的斜率差。",
            "lectureHallFit": "画面直观，操作简单，全班汇总后的结果非常清楚。",
            "resultHint": "斜率表示屏幕上每多一个项目，搜索时间增加多少；两个方框中的项目合在一起计算。特征搜索斜率通常接近零，因为不管项目有多少，颜色不同的那一个都一眼就能看到；联合搜索斜率明显为正，说明是逐个搜索的。斜率差就是这两个斜率之差。"
        },
        "popout_search": {
            "studentAction": "学生在特征搜索和联合搜索的画面中判断目标是否出现。",
            "principle": "特征搜索与联合搜索。",
            "projectorOutput": "两种搜索方式的反应时中位数和斜率差异。",
            "lectureHallFit": "与核心任务中的二选一迫选（2AFC）搜索一样，比较特征搜索与联合搜索，但采用经典的“出现 / 未出现”判断（Treisman & Gelade, 1980）：一半的画面中没有目标，学生因此也能体验到穷尽搜索。只有容易的条件才是“跳出”（pop-out）搜索；斜率只根据目标出现的试次计算。2AFC 版本用较少的试次就能得到更清晰的斜率；如果课上要讲目标未出现的试次，请选择本版本。",
            "resultHint": "斜率表示每多一个项目，搜索时间增加多少（ms/项目）。特征搜索斜率通常接近零（不管项目有多少，颜色不同的圆形都一眼就能看到），联合搜索斜率则明显为正，所以联合搜索条件的反应时中位数更长。"
        },
        "location_probability": {
            "studentAction": "学生在多个 L 中找出横放的 T，并判断它的底端朝向哪一边。学生事先不知道的是，在第 1 部分中，T 更常出现在画面的某一个象限（位置概率学习，也称概率线索）。在第 2 部分中，各象限的概率相同，用来检验学到的偏向是否保持；最后还会问 T 最常出现在哪个象限。",
            "principle": "在相似的字母中寻找目标。",
            "projectorOutput": "第 1 部分（训练）和第 2 部分（各象限概率相同）中，高频象限与其他象限的搜索时间。主要结果是第 1 部分的优势，以毫秒表示，其中包含短时的重复效应。控制台另外显示第 2 部分的优势及其区间和 d_z（这才是学习的证据）、对重复效应的描述性检查，以及说对高频象限的学生比例。",
            "lectureHallFit": "中途没有休息。请在课前创建场次，或在创建时关闭投影画面，因为场次面板会说明实验设计。公布之前不要透露任务考察什么；学生做任务时，大屏幕上保持投影模式，不要显示控制台；请大家保持安静，直到所有人都回答了最后一个问题。公布全班结果之后，学生才能看到自己的结果。",
            "resultHint": "在第 1 部分中，T 出现在某一个象限的次数比其他象限多，这就是高频象限。“高频象限优势，第 1 部分”是你在其他象限的搜索时间减去在高频象限的搜索时间；正值表示在 T 常出现的地方找得更快。这一优势有一部分是因为 T 经常与上一个画面出现在同一象限。在第 2 部分中，各象限的概率相同，所以如果优势仍然存在，就更能说明学会了该往哪里看。单个结果波动很大，全班平均数才能显示出这一效应。"
        },
        "n_back": {
            "studentAction": "学生判断当前项目是否与 n 步之前的项目相同。",
            "principle": "持续更新与工作记忆负荷。",
            "projectorOutput": "击中率、虚报率、d′ 和反应时。",
            "lectureHallFit": "简短，许多学生都听说过；负荷的作用凭直觉就能明白。",
            "resultHint": "d′ 表示能在多大程度上把匹配试次与不匹配试次区分开；数值通常明显大于 0，数值越大，工作记忆的更新越好。击中多而虚报少，d′ 就高；反应时中位数反映的是反应速度。"
        },
        "digit_span": {
            "studentAction": "学生按原顺序和相反顺序复述简短的数字序列，每种长度有两个不同的序列；其中一个正确，这一长度就算通过；同一长度错两次，这一方向就结束。",
            "principle": "即时记忆的容量，以及倒背的额外要求。",
            "projectorOutput": "主要结果是顺背广度，顺背广度与倒背广度并排显示；控制台另外显示每个方向的正确序列比例，以及有多少学生通过了最长长度、有多少学生没有通过第一个长度。",
            "lectureHallFit": "简短、直观，容易与记忆容量的经典观点联系起来。每种长度使用两个序列（这是临床广度测验和 Treviño 等人（2021）的做法），与以前每种长度只用一个序列的程序相比，广度不那么取决于某一个序列碰巧容易或碰巧难；旧程序仍可在设置中选择。两个方向通常共需 4 到 8 分钟，只做一个方向需 2 到 4 分钟。在浏览器中以视觉方式呈现，是对口头测验的改编，没有临床常模。",
            "resultHint": "顺背广度表示你在这里能按原顺序复述多少个数字。倒背还需要把顺序反过来，所以两个结果分开显示。每种长度有两个序列，可以减小某一个特别容易或特别难的序列的影响。策略、注意、练习和输入方式都可能影响一次简短的实验。这是教学演示，没有诊断常模。",
            "teachingNote": "顺背广度表示学生能按出现的顺序复述多少个数字。倒背还需要把顺序反过来，所以两种广度并排显示，不求平均。每种长度有两个序列，广度就不那么取决于某一个容易或难的序列。通过了最长长度时，广度显示为“至少”，只是一个下限；第一个长度也没有通过时，按起始长度减一计算。这个浏览器版本是教学改编版，没有诊断常模。",
            "discussionQuestions": [
                "为什么每种长度用两个序列，得到的估计比用一个更稳定？",
                "最长长度处的“至少”对全班平均数意味着什么？",
                "为什么倒背广度通常比顺背广度小？",
                "为什么这个视觉呈现的浏览器版本没有临床常模？"
            ]
        },
        "spatial_working_memory": {
            "studentAction": "学生在网格上按顺序重现一系列空间位置。",
            "principle": "视觉空间工作记忆的容量。",
            "projectorOutput": "广度估计值，以及各序列长度的正确率。",
            "lectureHallFit": "适合触屏操作，便于比较言语记忆和空间记忆。",
            "resultHint": "记忆广度（阈值）是对空间工作记忆容量的估计，即仍能稳定重现的最长方块序列，成人通常约为 5 到 6。各序列长度的正确率在序列较短时通常保持在高水平，一旦长度超过这一广度就明显下降。"
        },
        "change_detection": {
            "studentAction": "学生判断一组图形在短暂间隔之后是否发生了变化。",
            "principle": "视觉工作记忆的限制与容量估计。",
            "projectorOutput": "各记忆项目数的正确率，以及容量 K 的估计值。",
            "lectureHallFit": "适合以工作记忆的测量为重点的课。",
            "resultHint": "视觉工作记忆容量（Cowan 的 K）估计视觉工作记忆中能同时保持多少个彩色正方形。在这样简短的实验中，学生通常达到约 2 到 3 个，经典的实验室估计约为 3 到 4 个。2 个项目时通常几乎全部正确；4 个和 6 个项目时，画面超出了容量，正确率下降，K 趋于平稳。"
        },
        "serial_reaction_time": {
            "studentAction": "学生对刺激出现的位置快速作出反应，其中有隐藏的规律反复出现。",
            "principle": "内隐序列学习。",
            "projectorOutput": "固定序列与随机序列的反应时中位数，以及打乱代价。",
            "lectureHallFit": "在课堂上就能清楚地看到：没有意识到规律，学习也可以发生。",
            "resultHint": "打乱代价（随机序列反应时减去固定序列反应时）表示反复出现的规律换成随机位置后，反应慢了多少。明显的正值说明序列被内隐地学会了，而且往往没有察觉，因为练习过的反应更快。"
        },
        "signal_detection": {
            "studentAction": "学生判断视觉噪声中有没有微弱的信号。",
            "principle": "辨别力、判断标准，以及不确定条件下的决策。",
            "projectorOutput": "击中率、虚报率、d′ 和判断标准。",
            "lectureHallFit": "很适合用来衔接注意与心理物理学两部分内容。",
            "resultHint": "辨别力（d′）由击中率和虚报率计算得出，表示能在多大程度上把信号与噪声区分开：数值越大越好，接近 0 表示猜测。判断标准（c）反映反应偏向：正值表示判断偏谨慎（更常回答只有噪声），负值表示判断偏宽松（更常回答有信号）。"
        },
        "motion_decision": {
            "studentAction": "学生判断一片杂乱的点朝哪个方向运动。",
            "principle": "不确定条件下知觉证据的积累。",
            "projectorOutput": "各相干性水平的正确率，以及辨别力斜率。",
            "lectureHallFit": "画面吸引人，适合讨论心理测量意义上的难度。",
            "resultHint": "相干性从 5% 增加到 30% 时，正确率通常上升，反应时下降，因为一起移动的点越多，方向越容易判断。辨别力斜率就是相干性每增加一个单位，正确率提高多少；预期结果是明显为正的斜率。"
        },
        "navon_global_local": {
            "studentAction": "学生在层级刺激中辨认整体水平或局部水平的字母。",
            "principle": "整体与局部加工，以及层级知觉。",
            "projectorOutput": "整体优先效应和正确率的模式。",
            "lectureHallFit": "适合作为知觉或注意课的补充，在概念上很有价值。",
            "resultHint": "整体优先效应（局部反应时 − 整体反应时）通常为正值：大字母比小字母辨认得更快。干扰效应（不一致条件反应时 − 一致条件反应时）通常也是正值，因为另一层级上相冲突的字母会使反应变慢。"
        },
        "mental_rotation_letters": {
            "studentAction": "学生判断旋转过的字母是正常的还是镜像的。",
            "principle": "心理变换与空间表征。",
            "projectorOutput": "各角度的反应时和错误率，以及旋转斜率。",
            "lectureHallFit": "经典、直观，得到的结果学生一看就懂。",
            "resultHint": "旋转斜率表示在头脑中把字母转正时，每多倾斜一度，反应时增加多少。斜率为正，且各角度的反应时从 0° 到 180° 稳步上升，是心理旋转以类比方式逐步、连续进行的经典标志。从各角度的错误率可以看出，大角度时用时更长，错误是否也更多。"
        },
        "mental_rotation_objects": {
            "studentAction": "学生比较旋转过的 3D 物体，判断两者是相同还是镜像。",
            "principle": "复杂空间形状的心理旋转。",
            "projectorOutput": "随角度变化的反应时和错误率，以及旋转斜率。",
            "lectureHallFit": "讲清楚心理旋转的基本概念之后，可以用它进一步深入。",
            "resultHint": "3D 旋转斜率表示两个物体之间的角度差每增加一度，反应时增加多少毫秒。各角度差的反应时从 0° 到 180° 通常稳步上升，斜率明显为正，这正是在头脑中把一个物体转到与另一个物体重合的标志。从各角度差的错误率可以看出，大角度时用时更长，错误是否也更多。"
        },
        "mueller_lyer": {
            "studentAction": "学生判断两个 Müller-Lyer 图形中哪一个看起来更长。",
            "principle": "知觉是建构的过程，可能出现系统性偏差。",
            "projectorOutput": "全班在两线等长时的错觉偏差，以及反转率。",
            "lectureHallFit": "学生先亲身体验到错觉，再由全班汇总结果加以印证，很适合课堂。",
            "resultHint": "错觉强度是在两线等长的试次中，认为箭羽向外的线更长的比例；明显高于 50% 就显示出经典效应。“错觉与实际”统计的是，箭羽向内的线实际更长时，仍有多少次选了箭羽向外的线，也就是错觉压过了实际长度。"
        },
        "redundant_target": {
            "studentAction": "圆点在注视点左侧、右侧或两侧同时闪现，学生一看到就尽快按同一个键（一个圆点和两个圆点出现得一样多）。少数试次中没有圆点，这时不需要反应。",
            "principle": "对短暂视觉信号的简单反应。",
            "projectorOutput": "一个圆点和两个圆点时的反应时中位数，以及冗余增益（一个圆点减去两个圆点）。控制台另外分别显示左右两侧的结果、与较快一侧相比的增益、漏掉的圆点、虚报和过早反应。",
            "lectureHallFit": "学生看到的名称是“圆点反应任务”；这个名称不会透露效应，因此全班可以自己推出实验设计。用时约两分半钟，只用一个反应键，手机横屏也可以做。对两个圆点的反应比对一个圆点稍快（冗余目标效应；Schmid & Schenk, 2022）。这一效应以毫秒计很小，作为标准化效应却很大：Schmid、Hesse 和 Schenk（2023）的元分析在校正发表偏倚后，估计健康成人的 g = 0.96，并得出约 14 名参与者就足以用 95% 的统计检验力检测到组效应；而单个人往往不表现出这一效应。因此很适合借此讨论：哪些结论适用于群体，哪些适用于个案。实验设计和计分方法沿用提议加入本任务的那位同行的实验室：一个圆点和两个圆点出现得一样多，注视点始终显示，一个圆点条件的数值取左侧中位数与右侧中位数的平均数。",
            "resultHint": "冗余增益是一个圆点时的反应时中位数（左右两侧取平均）减去两个圆点时的反应时中位数。正值表示出现两个圆点时你反应更快，这就是冗余目标效应。这一效应很小，所以单个结果波动很大，也可能是负值；全班平均数才能显示出这一效应。"
        },
        "delay_discounting": {
            "studentAction": "学生作五次选择：现在得到 500 欧元，还是等待一段时间后得到 1,000 欧元。等待时间随每次选择调整，逐步缩小范围，找出对本人来说两笔钱价值相等的延迟。",
            "principle": "在现在较少的钱与以后较多的钱之间作选择。",
            "projectorOutput": "全班等值延迟的分布（等值延迟是指 1,000 欧元要等待多久，才与现在的 500 欧元价值相等）和平均延迟；另外还显示选择“以后得到 1,000 欧元”的比例、第一次就这样选择的人数，以及结果落在量表两端的人数。",
            "lectureHallFit": "选择过程不到一分钟，没有练习，手机竖屏即可。这是已发表的五试次调整延迟任务（Koffarnus & Bickel, 2014），可以为每名学生得出一个粗略的等值延迟；从全班的分布可以看出，人们在等待与金额之间的权衡有多大差别。结果只是在今天的条件下、对假想金额的偏好，不是对冲动性的诊断，也没有实验条件之间的比较。结果页会解释双曲线模型 V = A / (1 + kD)，其中 k = 1 / ED50。",
            "resultHint": "根据你的选择，可以大致推算出：1,000 欧元要等待多久，对你的吸引力才与现在的 500 欧元差不多。这个时间越短，说明在本任务中，等待让钱贬值得越多。折扣率 k 在双曲线模型 V = A / (1 + kD) 中描述这一点：D 天后支付的金额 A，在今天的价值为 V；k = 1 / ED50，即等值延迟（以天为单位）的倒数。从全班的分布可以看出，人们的选择有多大差别；不能据此评判个人。",
            "teachingNote": "在延迟折扣中，同样的收益，以后得到可能不如现在得到有价值。这个简短的任务根据五次选择，粗略估计两者价值相等的时间点。全班的分布显示的是在今天的条件下人与人之间的差异，不能据此诊断或评判个人。",
            "discussionQuestions": [
                "为什么有人会更想要现在较少的钱？",
                "如果是真钱，或者金额更大，选择会改变吗？",
                "为什么这里的数值没有好坏之分？"
            ]
        },
        "contingency_learning": {
            "studentAction": "学生用四个键或按钮判断由四个字母组成的字符串的字体颜色：先用 #### 做 16 个练习试次，然后是 144 个试次，用四个中性词，分为三个区组，最后回答五个简短的问题，说明自己注意到了什么。",
            "principle": "快速判断短字符串的颜色。",
            "projectorOutput": "常见和少见的颜色–词配对中正确反应的平均反应时，以及相倚效应（少见减去常见）；错误率；三个区组各自的效应；事后说对主要颜色的词与没有说对的词各自的效应。以上都只根据能算出个人效应的学生。另外还根据所有人显示：有多少人注意到规律（是、否、不确定），说对了几种主要颜色，以及把握程度如何。",
            "lectureHallFit": "用时约五分钟，用四个反应键（S、D、J、K），手机上用四个按钮；默认情况下，每个字符串先以白色呈现 250 毫秒，再变成彩色（设置“白色预呈现”；0 = 一出现就是彩色，即经典程序）。学生看到的名称是“快速辨认颜色”：四个中性词中，每个词在 75% 的试次中以同一种颜色出现，对这些常见配对的正确反应往往更快（颜色–词相倚学习，contingency learning；Schmidt, Crump, Cheesman & Besner, 2007，实验 1）。这个缩短的课堂版本（3 × 48 个试次，测试中没有反馈，使用自选的德语单词，颜色针对屏幕作了调整）保留了原实验的频率结构，但还需要专门的预实验，不能保证效应的大小。之后的问题只描述印象，不能区分有意识的学习与无意识的学习。可以讨论：为什么各种颜色总体上出现得一样多？为什么每名学生的颜色–词对应关系都是随机抽取的？某个条件反应更快但错误更多，说明什么？要对意识下结论，还需要做什么研究？",
            "resultHint": "每个词大多以同一种颜色出现：这种颜色占该词试次的 75%，其他三种颜色都同样少见。从全班来看，对常见配对的正确反应可能比对少见配对更快；相倚效应就是少见配对反应时减去常见配对反应时。任务本来是判断字体颜色，但做着做着，词语也能为正确反应提供额外的线索；效应为正，与利用了这些规律的解释相符。有些人注意到了这种联系，有些人不确定；简短的问题描述的就是这些印象，但不能区分有意识的学习与无意识的学习。如果没有显示你自己的效应，下方会说明原因，例如可用反应太少或正确率低于 75%；全班结果仍然可以一起看。",
            "teachingNote": "每个词大多以同一种颜色出现，这种颜色占该词试次的 75%，其他三种颜色都同样少见。从全班平均数来看，对常见配对的正确反应可能更快。任务本来是判断字体颜色，但做着做着，词语也能为正确反应提供额外的线索；相倚效应为正，与利用了这些规律的解释相符。有些人注意到了这种联系，有些人不确定。简短的问题描述的就是这些印象，但不能可靠地区分有意识的学习与无意识的学习。",
            "discussionQuestions": [
                "为什么各种颜色总体上出现得一样多？",
                "为什么不同的人得到不同的颜色–词对应关系？",
                "反应更快，但错误也更多，这能说明什么？",
                "要对意识下结论，还需要做什么研究？"
            ]
        },
        "serial_position": {
            "studentAction": "学生先后看两份词表，每份 15 个词，每 1.5 秒出现一个词；每份词表之后，在 60 秒内逐个输入记住的词。开始时先用三个词做练习。",
            "principle": "记住逐个呈现的词表。",
            "projectorOutput": "全班在 15 个词表位置上的回忆曲线，包括回忆比例及其区间；首因效应（位置 1–3 减去 7–9）和近因效应（位置 13–15 减去 7–9），以百分点表示；来自另一份词表的输入，以及两份词表中都没有的输入。",
            "lectureHallFit": "用时约三分半钟，需要打字输入，手机竖屏即可。学生看到的名称是“记词语”；全班曲线通常显示出系列位置效应：开头的词记得好（首因效应），即时回忆时最后的词也记得好（近因效应），中间的词记得最差（Murdock, 1962；Glanzer & Cunitz, 1966）。词库由编者选定，没有常模数据（德语：设计方案中的名词，用 Glocke 和 Spiegel 代替了 Hose 和 Insel，因为后两者与 Dose 和 Pinsel 太像；英语：另选的一组同类词），这一版本还需要专门的预实验。每名学生抽到 30 种形式中的一种（两份词表循环移位，两份词表都可能排在前面），让每个词轮流出现在各个位置；服务器在全班范围内平衡这些形式（哪份词表在前，每两名学生平衡一次；移位每 15 名学生平衡一次），因此每个词在各位置上出现得一样多。计分时先统一格式（大小写、变音字母、首尾标点），再要求完全一致；容许拼写错误的计分结果单独报告。可以讨论：为什么曲线两端高？即时回忆对最后几个词有什么帮助？为什么复述对开头的词有帮助？为什么全班曲线比一名学生的两份词表更能说明问题？设置“填充任务”：每次回忆之前，用 30 秒做连续减 3 的倒数，可以让全体学生做，也可以随机让一半学生做。在 Glanzer 和 Cunitz（1966，实验 2）的研究中，这样的填充任务消除了曲线的近因部分，而前面的位置变化不大；因此选择一半学生时，可以在同一张图中看到两条曲线。",
            "resultHint": "能不能记住一个词，往往与它在词表中的位置有关。开头的词可能得到更多的学习，最后的词在即时回忆时往往还很容易想起来。策略、材料和时间安排都会影响这一模式。你这次简短的实验只是一个小例子；全班曲线比任何一条个人曲线都更能说明问题。",
            "teachingNote": "每人在每个位置上的数值，有两份词表时为 0、50 或 100%，只有一份时为 0 或 100%；全班曲线是这些个人数值的平均。开头的位置往往得益于更多的复述（首因效应），最后的位置得益于即时回忆（近因效应），中间通常最低。策略、材料和呈现速度都会影响曲线的形状。词表中断或缺失的参与记录不包括在内。",
            "discussionQuestions": [
                "为什么曲线两端高？",
                "即时回忆对最后几个词有什么帮助？",
                "为什么复述对开头的词有帮助？",
                "为什么全班曲线比一名学生的两份词表更能说明问题？"
            ]
        },
        "framing": {
            "studentAction": "学生阅读一个假想情境：一种疾病威胁着 600 人。然后从两个救助方案中选择一个，一个是稳妥方案，一个是风险方案。方案用获救的人数来描述，或者用死亡的人数来描述；每名学生只看到其中一种表述，随机分配。",
            "principle": "在一个假想情境中，在两个方案之间作一个决定。",
            "projectorOutput": "收益表述和损失表述下选择风险方案的学生比例，以及各自的区间和相差的百分点；每个比例所依据的回答数；跳过的人数；用于检查分配是否均衡的四个分配单元。",
            "lectureHallFit": "用时一到两分钟，没有练习，手机竖屏即可。学生看到的名称是“关于两个方案的决定”；服务器为每名学生分配收益表述（获救的人）或损失表述（死亡的人），每两人一组随机平衡，因此两组人数最多相差一人；在每种表述内，两个方案的先后顺序也作了平衡。涉及 600 人的结构沿用 Tversky 和 Kahneman（1981）以及 Many Labs 的重复研究（Klein et al., 2014）；文字是 Classperiment 自己的教学改编版，尚未经过预实验。在损失表述下，各组往往更多地选择风险方案。这里测量的不是损失厌恶：一次框架决定得不出个人的损失厌恶数值，也得不出理性分数。可以讨论：为什么两种表述描述的是相同的结果？为什么只有随机分组才能显示框架效应？为什么单个班级的结果可能与已发表的模式不同？",
            "resultHint": "两种表述描述的是相同的可能结果。稳妥方案能救 200 人；风险方案有三分之一的概率救下所有人，否则一个人也救不了。研究在比较各组时常常发现，用死亡人数来描述时，选择风险方案的人更多。你的这一次选择，可以是在稳妥与风险之间的一种合理偏好。只有随机分配的两种表述之间选择比例不同，才能显示出全班的框架效应。这个例子研究的是框架效应，得不出个人的损失厌恶数值，也得不出总体的理性分数。",
            "teachingNote": "在被试间设计中，每人只做一个版本。随机分配是为了在平均水平上避免两组之间的系统差异。即使随机分配，人数少的组也可能碰巧不同。显示的差异描述的是全班的情况。两种表述描述的是相同的结果，两个方案的期望值也相等；框架效应体现在两种表述之间选择风险方案的比例差异，而不体现在任何一次单独的选择中。",
            "discussionQuestions": [
                "为什么两种表述描述的是相同的结果？",
                "为什么只有随机分配的两组才能显示框架效应？",
                "哪些原因可能使一个班级的比例与已发表的模式不同？",
                "如果方案涉及的是金钱而不是生命，选择会改变吗？"
            ]
        },
        "anchoring": {
            "studentAction": "学生回答四道知识题（地球到月球的距离、金星自转一周的时间、金门大桥的主跨长度、埃菲尔铁塔的台阶数）：每道题先判断真实值比给出的数小还是大，再输入自己的估计值。每名学生看到的四个数要么都偏低，要么都偏高，随机分配。",
            "principle": "四道知识题，用整数作出估计。",
            "projectorOutput": "四道题各自显示：低数值组和高数值组的估计值中位数；高组减去低组的差值，用该题自己的单位表示；原始估计值画成点，参考值画成线；每组的回答数和缺失的估计数；以及用于检查的题目顺序。",
            "lectureHallFit": "用时三到四分钟，需要输入数字，手机竖屏即可。学生看到的名称是“四道估计题”；服务器为每名学生分配低锚或高锚（四道题相同），每两人一组随机平衡，因此两组人数最多相差一人；在每组内，四种题目顺序也作了平衡。先与锚作比较（更小或更大），再用整数输入估计值；两步都可以跳过，没有时间限制。这种比较沿用 Tversky 和 Kahneman（1974）以及 Many Labs 的重复研究（Klein et al., 2014）；四道题、锚和文字是 Classperiment 自己的教学改编版，尚未经过预实验。每道题的全班指标是两组中位数之差；极端的估计值会保留，所以以中位数为主要指标。可以讨论：为什么同一道题，看到的数不同，估计也不同？为什么单个估计值显示不出锚定效应？为什么估计的准确性和锚定效应是两个不同的问题？",
            "resultHint": "给出的数可能使随后的估计向它靠近。在这个任务中，每人只看到一种锚的条件。因此，从你的单个估计值还看不出，没有这个锚或换一个锚时你会怎样回答。能说明问题的是随机分成的两组在同一道题上的比较。已有知识、偶然因素和题目的选择都可能影响结果。",
            "teachingNote": "给出的数可能使随后的估计向它靠近。在这个任务中，每人只看到一种锚的条件。因此，从单个估计值还看不出，没有这个锚或换一个锚时这个人会怎样回答。能说明问题的是随机分成的两组在同一道题上的比较。已有知识、偶然因素和题目的选择都可能影响结果。参考值仅供了解；估计的准确性和锚定效应是两个不同的问题。",
            "discussionQuestions": [
                "一个与答案毫无关系的数，为什么仍然能影响估计？",
                "为什么单个估计值显示不出锚定效应？",
                "四道题中哪一道的差异最大？可能是什么原因？",
                "如果事先了解某道题的相关知识，锚定效应会怎样变化？"
            ]
        },
        "representativeness": {
            "studentAction": "学生阅读四个虚构的简短案例。在其中两个案例中，判断关于某个人的两条陈述哪一条更有可能为真（也可以选择两者可能性相同）；在另外两个案例中，从 100 人的档案中随机抽取一人，用百分比估计这个人从事某一职业的概率，案例中的描述已明确说明不提供有用信息。每名学生看到的比例是 100 人中有 30 人或 70 人从事该职业，随机分配。",
            "principle": "四个虚构的简短案例：比较陈述，估计概率。",
            "projectorOutput": "第 1 部分：对每个合取案例，显示认为合取比单一事件更有可能的学生比例，以及选择两者可能性相同的学生比例，附区间。第 2 部分：对每个基础比率案例，显示 100 人中有 30 人的组和有 70 人的组给出的平均概率；两组相差的百分点，并与完全利用比例时的 40 个百分点对照；原始回答画成点，给出的比例画成线；每组的平均绝对偏差；缺失的回答；以及用于检查的案例顺序。",
            "lectureHallFit": "用时三到四分钟，需要阅读并输入百分比，手机竖屏即可。学生看到的名称是“四道简短的判断题”；合取部分始终在前。合取案例沿用 Tversky 和 Kahneman（1983）：只有认为合取比单一事件更有可能，才算违反概率规则；选择两者可能性相同是允许的。基础比率案例沿用代表性启发的经典研究（Tversky & Kahneman, 1974），但有意作了一处改动：案例说明描述与职业无关，因此概率只由给出的比例决定。服务器为每名学生分配 100 人中 30 人或 70 人的比例，每两人一组随机平衡，因此两组人数最多相差一人；在每组内，案例顺序和两条陈述的顺序也作了平衡。四段文字都是 Classperiment 自己的教学改编版，人物和职业均为虚构，尚未经过预实验；关于描述与职业无关的说明可能使偏差变小，这本身也是一个结果。可以讨论：为什么合取的可能性永远不会高于它的任何一个组成部分？为什么这里的概率只由给出的比例决定？经典范式与这个简短版本有什么不同？",
            "resultHint": "详细的描述可能让人觉得特别符合某一类人。但在合取中，两条陈述必须同时成立。所以“银行职员，并且参加志愿服务”的可能性最多与“银行职员”相同；两者可能性相同也是可以的。在两个基础比率案例中，已明确说明附加的描述是随机抽取的，与职业无关。因此，所求的概率只由给出的比例决定。出现偏差，可能是因为觉得描述符合、理解不同、注意不集中，也可能只是偶然。根据四个简短的回答，不能总体评判你的理性程度。已有的经典研究范式与这个简短版本并不相同。由于说明了描述与职业无关，全班可能几乎不出现偏差，这在教学上同样有启发。",
            "teachingNote": "详细的描述可能让人觉得特别符合某一类人。但在合取中，两条陈述必须同时成立，所以合取的可能性最多与单一事件相同；两者可能性相同也是可以的。在基础比率案例中，描述是随机抽取的，与职业无关，因此概率只由给出的比例决定。如果完全利用给出的比例，两组会相差 40 个百分点。出现偏差，可能是因为觉得描述符合、理解不同、注意不集中，也可能只是偶然；根据四个简短的回答，不能评判任何人的理性程度。由于说明了描述与职业无关，全班可能几乎不出现偏差，这本身也是一个结果。",
            "discussionQuestions": [
                "为什么合取的可能性永远不会高于它的任何一个组成部分？",
                "为什么在基础比率案例中，概率只由给出的比例决定？",
                "为什么有些回答仍然受到了描述的影响？",
                "经典范式与这个简短版本有什么不同？如果没有说明描述与职业无关，结果会有什么变化？"
            ]
        },
        "affective_priming": {
            "studentAction": "两个词先后快速出现，第一个呈现 200 毫秒；学生用 F 键或 J 键（或两侧的按钮）判断第二个词是积极还是消极。先做 12 个有反馈的练习试次，然后是 96 个试次，分为三个环节，每个环节 32 个试次。",
            "principle": "快速判断词语是积极还是消极。",
            "projectorOutput": "个人差值的全班平均数（效价不一致的词对减去效价一致的词对，依据各条件下正确反应的反应时中位数）及其区间；同一批参与者在效价一致和不一致词对上的平均反应时；四个条件及其正确率；个人差值的分布；以及有多少完成的参与记录未计入主要结果。",
            "lectureHallFit": "预计用时 4 到 6 分钟，另加全班讨论的时间。请尽量让大家安静地做，中途不要更换设备。效价一致和不一致这两种条件，请到统一讲解时再说明。出错是正常的。演示时请用全班的比较；单个人的差值可能波动很大。学生看到的任务名称是“给词语分类”，用两个键回答，或在横屏的手机上用两侧的按钮回答。第一个词是积极的或消极的，与第二个词的效价一致或不一致；从全班平均来看，两者一致时正确反应通常更快（评价性启动；Fazio, Sanbonmatsu, Powell & Kardes, 1986）。课堂版只使用词语，SOA 为 300 毫秒（第一个词 200 毫秒，空白 100 毫秒），并使用一套自编的固定中文词表（材料版本 zh-1；材料语言为其他语言的场次使用该语言的词表；效价由编写者判定，不是标准化评定的数值）；每个启动词（第一个词）和每个目标词（第二个词）在一致和不一致的词对中出现的次数相同。按键对应关系（积极在左或在右）由服务器分配，每两人一组随机平衡。只有做完全部 96 个试次，并且四个条件各有至少 12 个可用反应，个人差值才计入结果；这套词表和这个 96 个试次的版本尚未做过预实验，而且效应往往较小。可以讨论：为什么同样的第二个词既出现在效价一致的词之后，也出现在效价不一致的词之后？除了评价，还有什么会让某个词对更快？为什么全班平均数比单独一次实验更能说明问题？",
            "resultHint": "前面的词可能影响对后一个词的评价。在这项任务中，如果两个词都偏积极或都偏消极，预期全班的正确反应平均更快。这一差值称为评价性启动。词义关联、反应准备、练习和错误也可能影响结果。Classperiment 的这个简短版本测不出个人稳定的态度。全班差值较小或方向相反，只是观察到的结果，并不证明评价普遍没有影响。",
            "teachingNote": "前面的词可能影响对后一个词的评价。在这项任务中，如果两个词都偏积极或都偏消极，预期全班的正确反应平均更快。这一差值称为评价性启动。词义关联、反应准备、练习和错误也可能影响结果。Classperiment 的这个简短版本测不出个人稳定的态度。全班差值较小或方向相反，只是观察到的结果，并不证明评价普遍没有影响。",
            "discussionQuestions": [
                "为什么同样的第二个词既出现在效价一致的词之后，也出现在效价不一致的词之后？",
                "除了评价，还有什么可能让某个词对更快，例如词义关联或反应准备？",
                "为什么全班平均数比单个人的差值更能说明问题？如果全班差值的方向相反，又意味着什么？"
            ]
        },
        "drm_false_recognition": {
            "studentAction": "学生先用两个词和两次判断做练习。然后学习两份词表，每份 12 个词（每 1.5 秒一个词，共 41 秒），再回答 28 个再认问题，选择“看到了”或“没看到”（F / J 键或两个按钮，每题最多 6 秒；无障碍模式为 10 秒）：先是四个从未显示过的主题词（两个的词表学过，两个的词表没有学过），然后是 12 个学过的词和 12 个新的控制词。",
            "principle": "学习两份词表，然后再认词语。",
            "projectorOutput": "主要结果是个人差值的全班平均数：主题学过时把主题词判断为“看到了”的比例，减去主题未学过时的比例，以百分点为单位，附 95% t 区间（每人权重相同，只包括四个主题词都已回答的参与者）。四根条形，坐标轴固定为 0–100%：学过的词被正确再认（击中率），新的控制词被判断为“看到了”（虚报率），两者都只包括 12 题中至少回答了 9 题的参与者；另外两根是主题词的两个比例；每根条形下方标出 n。一张表列出四个主题词，以及每个词在学过和未学过其词表时被判断为“看到了”的比例（Wilson 区间，每格标出 n），还有按主题平衡的控制值；各主题的格内人数不等时会有提示。此外还有已开始、已完成和有效的参与记录数，以及各种未计入结果的原因；无数据和人数较少时显示规范中规定的说明文字。教师控制台上还有“方法与计数”部分，列出不完整的比较、中断的参与记录、重复参与、超时和作废的问题。",
            "lectureHallFit": "预计用时约 2 到 3 分钟，另加讨论时间（如果每题都用满时限，约 4.5 分钟）。请在讲授 DRM 范式之前使用：了解这一范式的学生可能会有不同的回答，这是本演示的一个局限。学生看到的任务名称是“再认词语”；主题词、诱饵词和错误记忆要到公布之后的统一讲解中才会提到。本任务改编自 Roediger 和 McDermott（1995）的 DRM 范式，使用四份自编的中文词表，每份十二个词，未经标准化（材料版本 drm-zh-own-v1；材料语言为其他语言的场次使用该语言的词表）；Stadler、Roediger 和 McDermott（1999）报告过词表之间差异很大，因此全班可能显示不出差异。每人学习四个主题中的哪两个，由服务器平衡（六种主题组合，每六人一组随机平衡）；每种组合中两份词表的先后顺序（轮流交替）和“看到了”所在的一侧也由服务器平衡，因此每满十二人，每种有先后顺序的组合恰好出现一次。词表显示期间，如果页面切到后台或其他窗口切到前面，本次实验就此结束（计数，但不纳入分析）；如果发生在回答问题时，只有该问题作废。手机可以竖屏使用。在共用设备（机房电脑）上，同一浏览器用户配置中之后的每次参与都算作重复参与。设置“回答时限”：默认为 6 秒；10 秒是无障碍模式，使用单独的版本，不会与 6 秒的场次合并。",
            "resultHint": "意义相关的词可以激活同一个主题的含义。因此，一个符合主题的词即使没有显示过，也可能让人觉得熟悉。这里的关键是与另一些主题词比较，它们的词表事先没有学过。中文词表是自编的，未经标准化；单独一个班级可能显示不出差异。这项简短的任务不能说明个人的某个日常记忆是真是假。",
            "teachingNote": "意义相关的词可以激活同一个主题的含义。因此，一个符合主题的词即使没有显示过，也可能让人觉得熟悉。这里的关键是与另一些主题词比较，它们的词表事先没有学过。中文词表是自编的，未经标准化；单独一个班级可能显示不出差异。这项简短的任务不能说明个人的某个日常记忆是真是假。",
            "discussionQuestions": [
                "为什么要把主题词与词表未学过的主题词比较，而不是只统计它们有多少次被判断为“看到了”？",
                "为什么四个主题词排在测试的最前面？如果放在其他新词之后，结果可能有什么变化？",
                "为什么这项简短的任务不能说明个人的某个日常记忆是否真实？单个人的数值以 50 个百分点为一级，为什么很不确定？"
            ]
        },
        "sperling_partial_report": {
            "studentAction": "学生注视浅色背景中央的一个点；一个 3 × 4 的大写字母阵列出现约 50 毫秒，随后（立即或 1 秒后）某一行的左侧出现黑色箭头，呈现 200 毫秒。学生在字母键盘上（或用电脑键盘）从左到右输入该行的四个字母，不知道的字母选“不知道”，并在 8 秒内确认。先看三个不限时的示例，再做 6 个有反馈的练习试次，然后是 36 个试次，分为 3 个区组，每个 12 个试次，中间有短暂休息。",
            "principle": "字母阵列极短暂地出现，然后报告其中一行。",
            "projectorOutput": "图中有两个点，“即时线索”和“线索延迟 1 秒”，坐标轴固定为 0–100%：个人在正确位置上报告出的字母比例的全班平均数。两个点来自完全相同的学生（每种线索时间至少 12 个技术上有效的试次，每行至少 3 个），附 95% 区间，每名学生一条浅色线（只在教师控制台和大屏幕上显示，从不发布）；主要结果是即时线索的优势，以百分点为单位，附 t 区间。图下方是每种线索时间的全班合计（有效试次、技术故障、完全空白的回答）。只有一名可分析的学生时，标明为单个观察值；不足 10 人时，显示人数较少的说明；一句中性的说明给出优势为正、为零和为负的学生人数；如果全班有很多回答位置空着，会出现提示。教师控制台上另有各行和各线索时间的卡片、以百分点为单位的配对统计量，以及“方法与计数”部分（按原因分列的技术故障、空白回答、未回答和选“不知道”的位置及各自的分母、实测的字母阵列呈现时间）。不给出容量数值。",
            "lectureHallFit": "预计用时 4 到 5 分钟（慢的话约 8 分钟），另加讨论时间；适用于笔记本电脑和竖屏的手机（字母键盘占满 320 px 宽的手机屏幕；窗口较矮的横屏中，字母键盘显示在字母阵列旁边）。请让学生把设备平放好，关闭其他窗口，并关闭省电模式：低于每秒 50 帧时，区组不会开始。学生看到的任务名称是“一眼看字母”。字母阵列由应用自行生成（不使用测验材料）：18 个辅音字母（B C D F G H J K L M N P R S T V W Z），每个阵列为 3 × 4，含 12 个不同的字母；字体为 IBM Plex Mono SemiBold，32 CSS px，中心间距 40 px，在浅色和深色主题下都是 #EEEEEE 底上的黑字。每种线索时间的阵列都按规范中的循环方法生成（18 个字母先随机排成一个基础顺序；第 s 个阵列在位置 p 上放第 s + p 项，箭头所指的行是 s mod 3），因此每个字母在每个位置上各出现一次，并在所指行的每一列上各当一次目标。同样的四字母行在每种线索时间中出现三次（其中一次被箭头所指）；两种线索时间都是如此，但靠后的试次可能因此稍微容易一些。阵列的呈现时间取最接近 50 毫秒的整数帧（60 Hz 时为 3 帧，120 Hz 时为 6 帧）；即时箭头从阵列消失的那一帧开始出现，延迟箭头再晚 1,000 毫秒。箭头消失之前，如果页面切到后台，窗口大小、缩放比例或屏幕方向发生变化，或出现不规则的帧，该试次就因技术原因无效，并且不会重做。字母只有在原来的位置上才算正确；每人在每种线索时间下的数值，是三行正确率的不加权平均数；个人优势值要求每种线索时间至少有 12 个有效试次，每行至少 3 个；超过时限或正确率低都不会使任何人被排除。对可提取字母数的经典推算是 3 × 所指四字母行的平均正确字母数（= 12 × 正确比例），前提是所指的行能代表整个画面；它描述的是在这种呈现、线索和报告条件下可提取的信息，而不是图像记忆本身的个人容量，因此本任务不给出容量数值。依据 Sperling（1960, Psychological Monographs 74(11), https://doi.org/10.1037/h0093759；模型见 Sperling, 1963, Human Factors 5, https://doi.org/10.1177/001872086300500103），他用声音指示各行，并比较了部分报告与全部报告；本版本只使用视觉箭头和两种线索延迟，因此不声称部分报告优于全部报告。关于浏览器计时的局限，见 Bridges 等人（2020, PeerJ 8:e9414, https://doi.org/10.7717/peerj.9414）：帧数据描述的是浏览器安排的时间，而不是屏幕上实际的光。如果任务对某个班级太难（例如用手机输入时），有三项设置可以降低难度：延长阵列的呈现时间（100 到 200 毫秒），延长回答时限（12 或 16 秒），或每行改为三个字母；呈现时间越长，所测到的图像记忆成分越少。",
            "resultHint": "即时线索可以让人选取到一些信息，而延迟之后，这些信息就较难提取。本次实验用指示某一行的视觉箭头和两种线索时间来呈现这一点。注意、阅读、呈现方式和反应速度都会影响结果。经典的部分报告法还使用声音，并与全部报告法比较；这两部分在这里没有考察。",
            "teachingNote": "即时线索可以让人选取到一些信息，而延迟之后，这些信息就较难提取。本次实验用指示某一行的视觉箭头和两种线索时间来呈现这一点。注意、阅读、呈现方式和反应速度都会影响结果。经典的部分报告法还使用声音，并与全部报告法比较；这两部分在这里没有考察。",
            "discussionQuestions": [
                "为什么必须等字母阵列消失之后，才能指示要报告哪一行？",
                "在什么假设下，可以由报告的一行推断整个画面？",
                "视觉线索本身可能有什么影响？"
            ]
        },
        "transitive_inference": {
            "studentAction": "学生学习六个虚构名字（Naro、Veku、Pali、Tumo、Sefi、Loda）的隐藏排序，排序在每台设备上随机生成。先用另外两个名字做四次练习比较，然后每次从一对名字中选择排名更高的一个（点击卡片或按 F / J 键，每对最多 4 秒）。学习阶段只出现五个相邻名字对，每次回答后都有反馈，共 2 到 4 个区组，每个 20 次比较，直到连续两个区组几乎没有错误。随后是 48 次没有反馈的比较，既有学过的相邻名字对，也有新的名字对。",
            "principle": "学习判断两个虚构的名字中哪个排名更高。",
            "projectorOutput": "公布后显示三个未训练的内部名字对（B–D、C–E、B–E）的正确率：每名学生一个点，附等权重平均数、95% t 区间和一条 50% 参考线，分为两个单独描述的组：达到学习标准和未达到学习标准（这两组由学习结果自然形成，绝不是随机分配的条件）。旁边是完成的参与记录中达到标准的比例（Wilson 区间），以及提前结束、中断和重新开始（先前接触过任务）的参与记录。其他图：各组在训练过的相邻名字对、未训练的内部名字对和未训练的含端点名字对上的正确率，使用同一条百分比坐标轴；排序距离图（B–D 和 C–E 的距离为 2，B–E 的距离为 3；从不混入含端点的名字对）和正确回答的用时比较（距离 2 − 距离 3，每个内部名字对至少有 4 次正确回答），默认显示达到标准的组，另一组可展开查看。一组只有一到四人时，显示人数较少的说明；不会作出“显著高于 50%”的论断。教师控制台上还有“方法与计数”部分（达标比例、所用区组数、提前结束的参与记录、中断、超时、用时）。",
            "lectureHallFit": "预计用时 6 到 9 分钟（如果每次都用满时限，并且做满四个学习区组，约 11.5 分钟），另加导入和讨论的时间；适用于笔记本电脑和竖屏的手机。学生看到的任务名称是“找出排序”；“内部名字对”和“端点”这两个说法以及预期的正确次数，在公布之前都不会显示。每台设备把名字随机分配到 A 到 F 六个名次上（全部 720 种顺序的概率相同），并在整次实验中保持不变；全班结果按名次对汇总，从不按名字汇总。学习：每个区组 20 次比较（每个相邻名字对四次，排名更高的名字在左右两侧各两次；同一对不会连续出现，排名更高的名字最多连续三次出现在同一侧，跨区组也是如此）；注视点 400 毫秒，名字对最多 4,000 毫秒，反馈 800 毫秒，并在卡片上突出显示排名更高的名字，空屏 300 毫秒；名字对出现 200 毫秒之后的回答才有效，一直按住的键要先松开。从第 2 区组起，如果最近两个区组都至少答对 20 次中的 17 次，并且每一对都至少答对 4 次中的 3 次（超时算作不正确），学习就结束；做完第 4 区组后无论如何都结束。学习标准只依据学习阶段的数据计算，所有学生的测试都相同。测试：48 个问题，分为两半，每半 24 个，中间没有明显的停顿（每个内部名字对八次，每个训练过的相邻名字对和每个含端点名字对各两次，左右位置在每一半和整体上都平衡；注视点 300 毫秒，名字对最多 4,000 毫秒，空屏 300 毫秒，没有反馈）。每人的主要迁移值是三个内部名字对正确率的平均数（各 8 次；超时算作错误，仍计入分母）；相邻名字对和含端点名字对单独报告；首次遇到各内部名字对（共 3 次）的结果也会报告，并明确提醒次数很少。测试中超时超过 9 次时，测试值只显示给学生本人（“未回答的比较太多”）；不会因为正确率低、效应的方向或没有出现距离效应而排除任何人。在学习或测试阶段，如果页面切到后台、其他窗口切到前面或重新加载页面，这份参与记录就不计入全班的图（学生继续做，得到个人结果）；重新加载后重新开始，或在重置之前于同一场次中再次参与，都算作先前接触过任务。“结束任务”是唯一的退出方式（显示规范中规定的对话框）；提前结束的参与记录没有迁移值，但会计数。CSV 包含材料版本、名次顺序、学习标准的各字段、中断情况，以及以编码文本记录的每个问题（解码方法见教师指南）。依据 Potts（1972）和 Frank 等人（2005），关于推理性的顺序判断和排序距离参照 Merritt 和 Terrace（2011）；本版本会告诉学生存在一个固定的线性排序，因此反映的是有意识的学习和迁移，而不是无意识的推理；名字、数量和学习标准是本应用自己的教学改编，没有常模。",
            "resultHint": "你一开始只练习了排序中直接相邻的名字对。测试中的内部名字对用来考察这些关系如何迁移到未训练过的比较。含有最高或最低一项的名字对可能更容易，因此单独显示。排序距离越大，判断可能越容易。仅凭这项任务，无法确定结果来自哪种学习或推理策略。",
            "teachingNote": "学生一开始只练习了排序中直接相邻的名字对。测试中的内部名字对用来考察这些关系如何迁移到未训练过的比较。含有最高或最低一项的名字对可能更容易，因此单独显示。排序距离越大，判断可能越容易。仅凭这项任务，无法确定结果来自哪种学习或推理策略。是否达到学习标准的两个组是由学习结果自然形成的：迁移值应针对达到标准的组来解释，两组之间的差异不应看作效应。",
            "discussionQuestions": [
                "为什么 B–D、C–E 和 B–E 这几对最能说明问题？为什么含有最高或最低名字的名字对要单独显示？",
                "达到学习标准的学生迁移值高，为什么很难说明全班的情况？",
                "除了在头脑中建立一个有序的列表，还有哪些策略可以在新的名字对上得出正确回答？"
            ]
        },
        "affect_misattribution": {
            "studentAction": "屏幕上先出现注视点，然后是一张照片或一个纯灰色方块（75 毫秒）、空白图片框（125 毫秒）、一个陌生的黑白符号（100 毫秒），最后是黑白图案；学生只判断符号给人的感觉是“比较愉快”还是“比较不愉快”，按 F 键或 J 键，或点击两个回答按钮（哪一侧代表愉快，在全班范围内平衡）。先做 6 个练习试次，然后是 60 个符号，分为两个环节，每个 30 个符号，中间休息的时间自定，最后有一个选答的问题。",
            "principle": "判断陌生的符号给人的感觉比较愉快还是比较不愉快。",
            "projectorOutput": "三根条形：分别在积极照片、灰色方块和消极照片之后，个人判断为“比较愉快”的比例的全班平均数，三者始终来自同一批参与者（参与记录完整，每个条件至少有 12 个有效判断），附 95% 区间；主要结果是个人差值（积极照片 − 消极照片）的平均数，以百分点为单位，附区间；另有以百分点为单位的配对统计量，以及已开始、已完成和有效的参与记录数和各种未计入结果的原因。只有一到四个数值时，显示人数较少的说明；没有数值时，显示本任务的无数据说明。公布后显示关于灰色方块的说明。卡片：每人的超时、快于 100 毫秒的回答和技术故障，始终给出同一判断的人所占比例，以及对最后一个问题的回答（探索性）。教师控制台上还有“方法与计数”部分，列出各项计数以及实测的照片、空白和符号呈现时间。",
            "lectureHallFit": "预计用时约 3 到 5 分钟，另加讨论时间。有些图片令人不愉快，但没有使用露骨的暴力图片。参与者每次只判断符号，没有正确答案。图片的预期影响，请等到全班一起查看结果时再说明。这套改编材料仍在测试中。如果每次回答都用满 5 秒，仅正式部分就需要将近六分钟（整个任务约 7 分钟）。学生看到的任务名称是“判断符号”，可以用笔记本电脑或竖屏的手机；开始前有一段内容提示说明图片的情况，学生可以选择今天跳过这项任务。依据 Payne、Cheng、Govorun 和 Stewart（2005），使用自己的材料（材料版本 amp-1）：24 张 OASIS 照片（Kurdi, Lozano & Banaji, 2017；正式部分有 10 张积极照片和 10 张消极照片，每类含动物 4 张、物体 3 张、场景 3 张，都没有人物，平均唤醒度相当；另有 2 + 2 张练习照片；来源见“图片来源”），一个纯灰色方块作为中性启动刺激，以及 68 个专为本任务绘制的抽象符号（每个六笔；中性只是假定，未经标准化评定）。每个试次：注视点 500 毫秒，启动刺激 75 毫秒，空白 125 毫秒，符号 100 毫秒，掩蔽刺激持续到作出回答（最多 5 秒）；如果某一阶段的时长与计划相差超过 35 毫秒，标签页切到后台，窗口失去焦点，或窗口大小、缩放比例或屏幕方向发生变化，该试次就因技术原因无效，并且不会补做。60 个符号为每个人重新随机分配到各个图片位置；每张正式照片出现两次，每个符号出现一次。个人差值要求做完全部 60 个试次，并且每个条件至少有 12 个有效判断（100 到 5000 毫秒）；缺失的数值不作填补。公布结果后，数据收集即结束：此后完成的参与记录单独计数。德语和英语的参与记录合并分析；CSV 中注明语言以及代表愉快的一侧。原始程序使用汉字和另一套图片；这个使用 OASIS 照片和自制符号、共 60 个试次的版本尚未做过预实验。",
            "resultHint": "符号之前短暂出现的图片，可能影响这个符号给人的感觉有多愉快。你的三个比例表示，在积极照片、灰色方块和消极照片之后，符号被判断为“比较愉快”的频率；差值比较的是两种照片条件。单独一次 60 个符号的实验波动很大，不能说明你的态度或性格。",
            "teachingNote": "这项任务要求在一张短暂出现的图片之后判断陌生的符号。如果符号在积极图片之后比在消极图片之后更常让人觉得愉快，这就符合一种解释：对图片的评价转移到了符号上。研究这一差值的方法是情感错误归因程序（AMP）。差值可能来自多种评价和解释过程。仅凭本次结果，既不能说明这种影响是无意识的，也不能测出某个人的稳定特点。这里使用的照片和自行设计的符号是 Classperiment 的新改编。",
            "discussionQuestions": [
                "为什么所有人在积极、消极和灰色的启动刺激之后，判断的都是同一类符号？为什么要为每个人重新把符号分配给图片？",
                "除了图片评价的转移，还有什么可能让符号在积极照片之后显得更令人愉快，例如猜测实验目的、当时的心情，或照片与灰色方块之间的区别？",
                "为什么全班平均数比单个人的差值更能说明问题？为什么这项任务不能说明一个人的态度或性格？"
            ]
        },
        "iat_flowers_insects": {
            "studentAction": "学生把 20 个词（花卉、昆虫、愉快的词和不愉快的词）归到左侧或右侧，用 F 键和 J 键，或在横屏的手机上用两侧的按钮；共七个环节，每个 20 到 40 个词，总共 190 个。上方的类别在某些环节之间会变化；选错后会出现叉号，直到选对一侧才消失。",
            "principle": "快速把词语归到左右两侧。",
            "projectorOutput": "个人 D 分数的全班平均数及其区间，附零线；每个有效的 D 分数显示为一个点，不附姓名；同一批参与者在组合 A（花卉 + 愉快在同一侧）和组合 B（昆虫 + 愉快在同一侧）下到正确反应为止的平均用时（含纠正错误的时间），以及配对差值 B − A；按起始顺序分列的 D 分数及各自的 n；每种组合的首次反应错误；以及已开始、已收到、完整和有效的参与记录数，附没有 D 分数的各种原因。",
            "lectureHallFit": "预计用时 6 到 9 分钟，另加讨论时间。类别的左右位置会变化几次，请让学生在每个环节开始前先看新的类别标签。出现叉号后的纠正属于测量的一部分。做完后，请讨论全班在两种组合下的速度。仅凭单个数值，不能对个人得出可靠的结论。学生看到的任务名称是“词语归类”，用 F 键和 J 键回答，或在横屏的手机上用两侧的按钮回答。这是完整的七环节内隐联想测验（IAT；Greenwald, McGhee & Schwartz, 1998；结构依据 Greenwald et al., 2022），共 190 个归类试次，使用一套自编的固定中文词表（材料版本 zh-1；所有的词均为自行选择，不是标准化词库；材料语言为其他语言的场次使用该语言的词表）：第 1、2、5 环节练习左右位置，第 3、4、6、7 环节（120 个试次）用于计算 D 分数。没有回答时限，也没有额外的练习区组；环节之间的休息时间不限。起始顺序（先 A 或先 B）由服务器分配，每两人一组随机平衡；在每种起始顺序内，“愉快”所在的一侧也是每两人一组随机平衡。D 分数依据 Greenwald、Nosek 和 Banaji（2003），使用到正确反应为止的时间，因此错误已包含纠正所用的时间，不再另加惩罚时间；个人 D 分数要求参与记录完整，各组合环节剔除后至少保留 20 个试次中的 16 个和 40 个试次中的 32 个（Classperiment 自定的下限），快于 300 毫秒的反应不超过 10%，并且反应时有可测出的离散程度。这个版本尚未做过预实验。",
            "resultHint": "在内隐联想测验（IAT）中，同样的词要在两种不同的类别组合下归类。在“花卉 + 愉快”与“昆虫 + 不愉快”的组合下，归类往往比在相反的组合下更快。D 分数描述这一相对差异，并把纠正错误的时间计算在内。类别、选词、练习、顺序和当时的情境都会影响这个数值。这项课堂任务不能可靠地诊断个人的态度，也不能说明个人的行为。",
            "teachingNote": "在内隐联想测验（IAT）中，同样的词要在两种不同的类别组合下归类。在“花卉 + 愉快”与“昆虫 + 不愉快”的组合下，归类往往比在相反的组合下更快。D 分数描述这一相对差异，并把纠正错误的时间计算在内。类别、选词、练习、顺序和当时的情境都会影响这个数值。这项课堂任务不能可靠地诊断个人的态度，也不能说明个人的行为。",
            "discussionQuestions": [
                "为什么所有人都要在两种组合下给同样的词归类？为什么起始顺序要在全班范围内平衡？",
                "除了对花和昆虫的评价，还有什么可能让某种组合更快，例如练习、环节的顺序或词语的熟悉程度？",
                "为什么全班平均数比单个人的 D 分数更能说明问题？为什么单个数值不能说明一个人的态度或行为？"
            ]
        },
        "truth_effect": {
            "studentAction": "学生先阅读 12 条关于天文学的陈述，每条 6 秒，并评定它有多有趣（四级）；接着判断十个数字是偶数还是奇数（30 秒）；然后对全部 24 条陈述（12 条之前看过，12 条是新的）用六级量表评定，从“肯定是假的”到“肯定是真的”，每条最多 12 秒。开始前可以选做一次练习，用的是一个与主题无关的句子。",
            "principle": "阅读简短的陈述，稍后再作判断。",
            "projectorOutput": "主要结果是假陈述的个人差值（重复 − 新，以量表分计）的全班平均数及其区间；下方是真陈述的同一差值，有单独的 n；一张图，坐标轴固定为 1–6，显示新的和重复的假陈述的平均评定（与主要结果完全相同的参与者），以及新的和重复的真陈述的平均评定（单独的一批参与者）；全班差值小于 0.10 分时显示的说明；以量表分为单位的配对统计量；公布后还有“核对事实”：全部 24 条陈述及其更正和来源，不含评定。教师控制台上另有：每人的差值，以点显示，不附姓名；“方法与计数”部分（版本 A 和版本 B 各自的有效人数和平均差值、两者的等权重平均数、缺失的评定、中断的阅读和评定、完成的测试、始终给出同一评定的人、重复参与、提前结束，以及两个版本人数严重不平衡时的提示）；公布后还有每条陈述在重复时和作为新陈述时的全班平均数。",
            "lectureHallFit": "预计用时 4 到 6 分钟，另加 2 到 3 分钟全班讨论（如果每次都用满时限，约 8 分钟）；用手机竖屏即可。规范中的目录说明是：“判断陈述，看看重复会怎样影响可信度。”学生看到的任务名称是“判断陈述”；请在讨论天文学知识之前使用。24 条陈述由 Classperiment 用德语自行编写，对照 NASA 的资料页核对，并译成中文（材料版本：天文学 ZH 1；材料语言为其他语言的场次显示该语言的陈述；未经标准化：难度和基线可信度还有待预实验检验）。A、B 两份列表对每颗行星各有一条真陈述和一条假陈述。先显示哪份列表（版本 A 或版本 B）由服务器分配，每两人一组随机平衡，因此每条陈述在一个版本中是重复的，在另一个版本中是新的；这里的版本只指材料的安排，不是实验组别。阅读阶段 12 × 6 秒（1 秒后即可回答，回答不会缩短显示时间），填充任务 30 秒，测试每条陈述最多 12 秒。阅读某条陈述时，如果页面切到后台或窗口失去焦点，该陈述就不纳入重复效应的分析（也绝不改算作新陈述）；测试时如果页面切到后台，该条评定缺失；不会重做，也不作填补。个人差值要求完成测试，并且两种情况下 6 条中都至少有 4 条有效评定；不会因为知识少、效应方向与预期不同或评定全部相同（计为离散程度低）而排除任何人。如果设备之前已显示过这些陈述（任何场次或 /try），这份参与记录单独计数；因此，如果在阅读阶段之后重置场次，之后的参与都会变成重复参与。在共用设备上（机房电脑，或多名学生用同一浏览器用户配置的平板），之后的每次参与都算作重复参与，所以请使用个人设备，或让每名学生使用新的浏览器用户配置；教师控制台把这类参与记录列在“同一设备上已看过这些陈述”下。主动结束任务的学生会立即看到与已读陈述有关的事实。内容重叠：锚定效应任务会问到金星的自转（243 个地球日，陈述 VE3）；两个任务先后进行时，请说明这一点。Fazio 等人（2015）以及 Hassan 和 Barber（2021）描述过这一效应；这个简短版本尚未做过预实验。",
            "resultHint": "重复可以让一条陈述更容易加工，因而显得更可信。差值为正，表示在全班中，之前显示过的假陈述得到了更高的真实性评定。已有知识、注意和具体的陈述都会影响结果。这项简短的任务不能用来评判个人。",
            "teachingNote": "重复可以让一条陈述更容易加工，因而显得更可信。差值为正，表示在全班中，之前显示过的假陈述得到了更高的真实性评定。已有知识、注意和具体的陈述都会影响结果。这项简短的任务不能用来评判个人。说明：锚定效应任务也会问到金星的自转（陈述 VE3）；两个任务在同一节课上进行时，请说明这一点。共用设备：在机房电脑或共用的平板上，同一浏览器用户配置中之后的每次参与都算作重复参与；请使用个人设备或新的浏览器用户配置。",
            "discussionQuestions": [
                "为什么所有人都评定同样的 24 条陈述？为什么一半人先看列表 A，另一半人先看列表 B？",
                "为什么即使具备一些天文学知识，重复出现的假陈述也可能显得更可信？",
                "为什么全班平均数比单个人的差值更能说明问题？为什么这项任务不能说明一个人有多容易轻信？"
            ]
        },
        "gabor_contrast": {
            "studentAction": "学生注视灰色区域中央的圆点；随后出现一个条纹图案，约 100 毫秒，再经过 200 毫秒的灰色画面，出现两个按钮，判断条纹向左（\\）还是向右（/）倾斜。向左按 F 键，向右按 J 键，或点击按钮，时限为 1.8 秒。先做 8 个练习试次，使用最高对比度并有反馈，然后是 60 个试次，包含六个对比度，分两个区组，每个 30 个，中间短暂休息。",
            "principle": "判断短暂出现的条纹向哪一边倾斜。",
            "projectorOutput": "六个数据点，分别对应图像的标称对比度 1、2、4、8、16 和 32%（对数刻度）。每个点是该水平上个人正确率的全班平均数，附 95% 置信区间，只包括在每个水平上都有至少 8 个有效回答的学生。虚线标出 50%（两个选项时的随机水平）和 75%（对比度阈限的参考值）。主要结果是六个水平的平均数。图下方列出全班在各水平上的总数（有效回答、未及时回答、技术故障）。只有一名可分析的参与者时，显示为暂定曲线（n = 1）；二到九人时，附人数较少的提示；从十人起，只有当恰好一个相邻间隔跨过 75% 时，才用一句话指出 75% 位于哪两个相邻水平之间，否则说明无法确定唯一的范围。卡片：按条纹实际方向分列的正确率（用于讨论左右混淆），以及每人的技术故障数。各设备组采用同样的规则。",
            "lectureHallFit": "预计用时 3 到 4 分钟（较慢时约 5 分钟），讨论另计。可用笔记本电脑，也可用手机竖屏（横屏且窗口较矮时，会提示空间不足）。请提醒学生把设备放平，不要改变亮度、夜间模式和显示设置。学生看到的任务名称是“辨认条纹”。图案由应用自行生成，不使用图片素材：在 320 × 320 CSS px 的灰色画布上，192 CSS px 的区域内显示一个 Gabor 图案（高斯包络，标准差 32 px，每个周期 16 px，条纹与垂直方向成 ±45°，相位随机），按设备像素绘制。C 是写入画布的图像标称对比度，不是屏幕上经过校准的 Michelson 对比度；CSS 像素也不等于视角的度数。在 1% 和 2% 时，8 位图像与背景只差一到三个灰度级，所以最低的几个点在很大程度上取决于屏幕和教室环境。图案显示整数帧，取最接近 100 毫秒的帧数（在练习和每个区组之前测量）；标签页切到后台，窗口、缩放比例或屏幕方向改变，或者出现不规则的帧，该试次都因技术原因无效，并且不会重做。每个水平都有至少 8 个有效回答的人才计入曲线；不做拟合和插值，也不报告个人阈限，本任务从不发布到排行。依据 Sasaki 和 Yamada（2019, PeerJ 7:e8339, https://doi.org/10.7717/peerj.8339），该研究比较了在线测量和实验室测量，说明在线条件会怎样改变这类结果；后来的自适应阶梯法见 Levitt（1971, https://doi.org/10.1121/1.1912375）；浏览器计时的局限见 Bridges 等人（2020, PeerJ 8:e9414, https://doi.org/10.7717/peerj.9414）。一个空间频率、六个水平和 60 个试次是 Classperiment 自己的教学改编。",
            "resultHint": "对比度越高，两种条纹方向往往越容易区分。你的数值是在本轮条件下各对比度水平的正确率：屏幕、亮度、观看距离和呈现时间都会影响能看到什么。百分比描述的是图像文件；这不是经过校准的视力检查。",
            "teachingNote": "对比度越高，两种条纹方向往往越容易区分。曲线显示的是本轮条件下的心理物理关系。屏幕、亮度、观看距离和呈现时间都会影响能看到什么。百分比描述的是图像文件，不是经过校准的视力检查。",
            "discussionQuestions": [
                "为什么随机水平是 50%？",
                "如果增加重复次数，或者加入更多对比度水平，估计出的阈限范围会怎样变化？"
            ]
        },
        "font_size_jol": {
            "studentAction": "屏幕上逐个出现 24 个名词，12 个小字、12 个大字，每个 1.5 秒。每个词之后，学生在 5 秒内评定自己回忆出它的可能性（0 到 100%），最后用 60 秒输入记住的词。正式任务之前先用两个词做练习。",
            "principle": "学习词语，并估计自己能记住多少。",
            "projectorOutput": "两项指标并排放在同一条 0–100% 的轴上，来自同一批学生：小字和大字的平均评定值（预期回忆），以及小字和大字回忆出的比例（实际回忆）；两个差值（大字减小字，以百分点表示）及其区间。控制台上另有：每名学生的两个差值，以圆点表示，不附姓名；每种字号的高估或低估；一张单独的图，显示所有完整参与记录的回忆情况，n 单独标出；以及评定过少的、中断的和重复的参与记录各有多少。",
            "lectureHallFit": "预计用时 3 到 5 分钟，另加全班讨论；需要打字，手机竖屏即可。学生看到的任务名称是“学习并评定词语”。24 个词来自本任务的中文词库（材料版本 font-zh-own-v1；场次选用其他材料语言时，显示该语言的词库；均为自编词语，没有常模，也不是已发表的刺激），以设备自带的中文字体显示（应用的 Public Sans 字体不含汉字），字号为 24 和 64 CSS px，这并不决定实际的物理大小。服务器分配 48 种版本（24 种词序循环移位 × 2 种字号顺序，即大–小–小–大或与之相反），每 48 人一组随机平衡，因此每满一组 48 名学生，每个词在每个位置和每种字号上出现的次数都相同。实验设计部分会列出已满的组数和未满的一组；如果全班人数没有凑满一组，就只是近似平衡。测试期间把页面切到后台、调整窗口大小或缩放页面，本次实验就会中断并结束；开始之前可以缩放，并会记录下来。预期指标和校准指标要求每种字号至少有 10 个有效评定；回忆指标则计入每一条完整的参与记录。Rhodes 和 Castel（2008）发现，大字的评定值更高，而回忆几乎没有优势或完全没有优势；这个只用一份词表的简短版本尚未做过预实验。讨论要点：评定依据的是什么，两个差值为什么可能不一致，为什么没有差异或差异方向相反也是可能的结果。",
            "resultHint": "字号可能影响人们估计自己能记住多少。因此，可以把预期的差异与实际回忆的差异作比较。大字也可能使记忆略有提高。这个简短的任务显示的是这个群体的结果；没有差异，或者差异方向相反，都有可能。学习判断依据多种线索，单凭一个显眼的线索，很难说明之后能回忆出多少。",
            "teachingNote": "字号可能影响人们估计自己能记住多少。因此，可以把预期的差异与实际回忆的差异作比较。大字也可能使记忆略有提高。这个简短的任务显示的是这个群体的结果；没有差异，或者差异方向相反，都有可能。学习判断依据多种线索，单凭一个显眼的线索，很难说明之后能回忆出多少。",
            "discussionQuestions": [
                "除了字号，评定还可能依据什么？",
                "为什么评定的差异和回忆的差异可能不一致？",
                "如果大家事先都知道字号是有意变化的，结果会有什么不同？"
            ]
        },
        "color_report": {
            "studentAction": "屏幕上短暂出现两个或六个彩色方块（200 毫秒）；短暂停顿后，其中一个位置被标出，学生在色环上选出该位置的颜色，并在 8 秒内确认。每个试次中色环的朝向都不同。先试用一次，再做 6 个有反馈的练习试次，然后是 48 个试次（每种颜色数量 24 个），分两个区组。",
            "principle": "记住颜色，再从色环上选出来。",
            "projectorOutput": "2 种颜色和 6 种颜色时在色环上的平均偏差，来自同一批学生（每种颜色数量至少 16 个有效回答），画在 0 到 180 度的固定轴上：每名学生一条浅色线（只在控制台和大屏幕上显示，从不发布），另有全班平均数及 95% 置信区间。主要结果是 6 种颜色时增加的偏差（6 种减 2 种）及其区间；只有一名学生时标明为单个观察值，不足 10 人时附人数较少的提示。控制台上另有：两种颜色数量各自的偏差分布（六个 30 度的区段）和数据表；各自的已确认回答、漏答和因技术原因无效的试次；以及以度为单位的配对统计。",
            "lectureHallFit": "预计用时 4 到 5 分钟，另加全班讨论（学生回答很慢时，最长约 9 分钟）；可用鼠标、触摸屏或键盘，手机竖屏即可。学生看到的任务名称是“记忆中的颜色”，在第一个画面就可以跳过（任务需要分辨颜色；不询问任何信息，也不作诊断）。180 种颜色位于一个 CIELAB 圆上（L* 65，彩度 35，D65），转换为 sRGB 时没有裁切；它们的标称明度相同，但在未经校准的屏幕上并不等于亮度相同。度数指色环上的角度，不是视角。颜色画面的 200 毫秒按屏幕帧数计算，帧时长在练习和每个区组之前测量；从颜色画面出现到回答结束，如果标签页切到后台，窗口大小、缩放比例或屏幕方向改变，或者颜色画面出现不规则的帧，该试次就因技术原因无效，并且不会重做。每名学生的试次序列由带种子的随机数生成器单独生成（种子和生成器版本记录在 CSV 中）：在每种颜色数量下，每个位置作为目标三次，目标颜色在每个 30 度的区段中出现两次。计算个人差值时，每种颜色数量至少需要 16 个已确认且技术上有效的回答；漏答和因技术原因无效的试次只计数，从不按 0 度或 180 度计算。连续颜色报告由 Zhang 和 Luck（2008）提出；这个简短的版本既不估计猜测率，也不估计容量。讨论要点：色环为什么要转动，358 度和 0 度为什么相邻，除了记忆，还有哪些因素造成偏差。",
            "resultHint": "需要同时记住的颜色越多，之后选出的颜色往往偏离目标越远。这里比较的是两种颜色和六种颜色时在色环上的平均偏差。它反映知觉、注意、记忆和选择颜色时的动作。屏幕颜色和操作色环的方式也可能影响结果。这一轮简短的实验不能说明一个人有固定数量的记忆槽位。",
            "teachingNote": "需要同时记住的颜色越多，之后选出的颜色往往偏离目标越远。这里比较的是两种颜色和六种颜色时在色环上的平均偏差。它反映知觉、注意、记忆和选择颜色时的动作。屏幕颜色和操作色环的方式也可能影响结果。这一轮简短的实验不能说明一个人有固定数量的记忆槽位。",
            "discussionQuestions": [
                "为什么色环在试次之间要转动？",
                "为什么必须把 358° 和 0° 看作相邻的颜色？"
            ],
            "variantResultHint": "需要同时记住的颜色越多，之后选出的颜色往往偏离目标越远。这里比较的是两种颜色和四种颜色时在色环上的平均偏差。它反映知觉、注意、记忆和选择颜色时的动作。屏幕颜色和操作色环的方式也可能影响结果。这一轮简短的实验不能说明一个人有固定数量的记忆槽位。",
            "variantTeachingNote": "需要同时记住的颜色越多，之后选出的颜色往往偏离目标越远。这里比较的是两种颜色和四种颜色时在色环上的平均偏差。它反映知觉、注意、记忆和选择颜色时的动作。屏幕颜色和操作色环的方式也可能影响结果。这一轮简短的实验不能说明一个人有固定数量的记忆槽位。"
        },
        "semantic_priming": {
            "studentAction": "屏幕上先后出现两个字母串，第一个呈现 200 毫秒。学生判断第二个是不是真正的词，用 F 键或 J 键（或两侧按钮）回答：先做 12 个有反馈的练习试次，然后是 96 个测试试次，分三个区组。",
            "principle": "快速判断一个字母串是不是词。",
            "projectorOutput": "第一个词相关和无关时，对目标词作出正确反应的平均反应时；启动效应（无关减相关）及其区间；两种词条件的正确率。以上都只包括能算出个人效应的学生。另有全体学生的非词正确率、总正确率和超时数。",
            "lectureHallFit": "约四分钟，使用两个按键（F = 词，J = 非词），或在手机横屏时使用两侧按钮。学生看到的任务名称是“是词还是非词？”。一半目标词出现在相关的第一个词之后（如面包–黄油），另一半出现在无关的词之后；相关的目标词通常识别得更快（语义启动；Neely, 1977; Hutchison et al., 2013）。两个材料版本互换哪些目标词是相关的；服务器交替分配这两个版本，所以就全班而言，每个目标词在两种条件下都会出现。课堂版本只用一种 SOA，为 200 毫秒，共 96 个试次；词语材料（德语和英语）选自 Semantic Priming Across Many Languages 项目中经过匹配的刺激（Buchanan et al., 2025；MIT 许可证）：相关词对取自该项目的数据库，非词是其中在长度上与目标词匹配的假词，非词试次的第一个词与其他试次的第一个词来自同样的主题组合。这些材料尚未通过语言预实验检验。讨论要点：为什么同样的目标词对一些学生是相关的，对另一些学生是无关的；如果反应更快但错误也更多，说明什么；为什么全班的效应可能比个人数值更清楚。",
            "resultHint": "这里比较的是在相关和无关的第一个词之后，对词的正确反应。数值为正，说明在相关的第一个词之后，词识别得更快。先看到一个词，可能使相关词的加工更容易（如面包–黄油）；两份材料词表的目标词具有可比性，差值在同一个人内部计算。这一结果还取决于选用的词、对语言的熟悉程度和实验过程。这个简短的版本展示的是群体结果，不能完全区分语义激活、联想和预期等解释。如果没有显示你的启动效应，下方会说明原因，例如可用反应太少，或正确率低于 80%；你的正确率仍会显示。",
            "teachingNote": "先看到一个词，可能使相关词的加工更容易。两份材料词表的目标词具有可比性，差值在同一个人内部计算。这一结果还取决于选用的词、对语言的熟悉程度和实验过程。这个简短的版本展示的是群体结果，不能完全区分语义激活、联想和预期等解释。",
            "discussionQuestions": [
                "为什么同样的目标词在其他人那里属于另一种条件？",
                "如果反应更快，但错误也更多，说明什么？",
                "为什么全班的效应可能比单个人的数值更清楚？"
            ]
        },
        "psychomotor_vigilance": {
            "studentAction": "学生等待一个信号，等待时间无法预测；信号一出现就尽快反应。",
            "principle": "即使任务非常简单，持续性注意也会随时间波动。",
            "projectorOutput": "反应时中位数、注意失误次数、慢反应试次的比例和反应时变异性。",
            "lectureHallFit": "时间短，结果稳定，用手机也容易完成，适合作为注意的基础演示。",
            "resultHint": "注意失误是指非常慢的反应（反应时 ≥ 500 ms）；持续保持警觉时，这种情况很少出现。反应时中位数低、反应时变异性小，说明准备状态稳定；注意失误多、变异性上升，则是警觉性下降的典型表现。"
        },
        "rapid_visual_processing": {
            "studentAction": "学生监测快速呈现的数字流，并报告目标序列是否出现。",
            "principle": "要持续注意，就要在时间压力下把刚刚出现的内容保持在活跃状态。",
            "projectorOutput": "击中率、虚报率、d′ 和检测反应时的中位数。",
            "lectureHallFit": "这个简短的监测任务能清楚地显示速度与正确率之间的权衡。",
            "resultHint": "d′ 衡量把序列 2-4-6 与普通数字流区分开的可靠程度：0 相当于猜测，数值越高，持续性注意越敏锐。击中是指检测到目标序列；虚报是指报告了并未出现的序列。"
        },
        "left_right": {
            "studentAction": "学生根据“左”或“右”的字义作出反应，不理会它在屏幕上的位置。",
            "principle": "与任务无关的空间编码也能引起相容性效应。",
            "projectorOutput": "对应条件和不对应条件的反应时，以及空间相容性效应。",
            "lectureHallFit": "讲解快，用时短，适合用来比较类似 Simon 任务的不同冲突来源。",
            "resultHint": "空间效应是不对应条件反应时减去对应条件反应时：“左”或“右”出现在与字义相反的一侧时，反应会变慢，这个差值就是变慢的量。通常为正，约几十毫秒，因为无关的位置会自动启动同侧的反应。"
        },
        "donders_response_types": {
            "studentAction": "学生依次完成简单反应、Go / No-Go 和选择反应三个区组。",
            "principle": "增加心理操作，总的加工时间就会变长。",
            "projectorOutput": "各区组的反应时中位数，以及 Go / No-Go 代价和选择代价。",
            "lectureHallFit": "在心理学史上很重要，讲课时很容易与心理计时法联系起来。",
            "resultHint": "简单反应时最快，作为基线；Go / No-Go 还需要辨别刺激，选择反应时又增加了反应选择。每项代价都是该区组的反应时减去简单反应时，所以两项通常都为正，顺序为：简单反应时 < Go / No-Go < 选择反应时。"
        },
        "stimulus_quality": {
            "studentAction": "学生辨认清晰的和模糊的数字，按键对应关系不变。",
            "principle": "反应变慢可能发生在知觉编码阶段，早于反应选择。",
            "projectorOutput": "清晰刺激和模糊刺激的反应时，以及模糊代价。",
            "lectureHallFit": "操作简单，直接展示知觉阶段的变慢。",
            "resultHint": "模糊代价是模糊刺激的反应时减去清晰刺激的反应时，也就是数字变模糊时，辨认它要多花多少时间。通常为正，因为刺激质量较差会使早期的知觉编码阶段变慢。"
        },
        "posner_letter_match": {
            "studentAction": "学生判断两个字母的名称是否相同，不论它们看起来完全一样（AA），还是大小写不同（Aa）。",
            "principle": "完全一样的字母可以凭视觉形状匹配；大小写不同的字母必须通过名称匹配，因此用时更长（Posner & Mitchell, 1967）。",
            "projectorOutput": "物理相同（AA）和名称相同（Aa）的字母对的反应时中位数，以及名称代价（Aa 减 AA）。",
            "lectureHallFit": "整个任务只有一条说明；适合作为讲解心理计时法和表征层次的经典入门。",
            "resultHint": "名称代价是名称相同（Aa）的反应时减去物理相同（AA）的反应时，两者都只取正确的“相同”反应。AA 只看形状就能匹配，Aa 必须通过字母名称，所以代价通常为正（Posner & Mitchell, 1967）。每人每种类型只回答几对字母，所以个人数值波动很大，甚至可能为负；能重现这一效应的是全班平均数。Aa 字母对的正确率低，通常说明是按外形而不是按名称判断的。"
        },
        "hearts_and_flowers": {
            "studentAction": "看到爱心，学生在同侧反应；看到花朵，在对侧反应。",
            "principle": "执行控制既包括抑制，也包括保持规则。",
            "projectorOutput": "一致、不一致和混合区组的反应时和正确率。",
            "lectureHallFit": "学生马上就能体会到混合规则带来的控制代价。",
            "resultHint": "混合代价是混合区组的反应时减去爱心区组的反应时：爱心规则（同侧）和花朵规则（对侧）交替出现时，反应会变慢，这个差值就是变慢的量。通常为正。花朵区组一般也比爱心区组慢，因为必须克服在同侧反应的冲动。"
        },
        "trail_making": {
            "studentAction": "学生按顺序连接各个项目，先在一个序列内连接，再在两个序列之间交替连接。",
            "principle": "用一种简单的形式，就能把视觉搜索、加工速度和切换区分开来。",
            "projectorOutput": "A 部分和 B 部分的完成时间，以及切换代价（B − A）。",
            "lectureHallFit": "适合触屏操作，容易讲解，可以从神经心理学过渡到认知控制。",
            "resultHint": "切换代价是 B 部分（交替连接 1-A-2-B）比 A 部分（只有数字）多用的时间。B 部分通常明显更慢，因为除了视觉搜索和动作速度，在数字序列和字母序列之间不断切换还会增加执行控制的负荷。"
        },
        "card_sorting": {
            "studentAction": "学生把图片卡（颜色、形状、数量）放到四张模板卡中的一张上，只根据“正确”或“错误”的反馈推断隐藏的分类规则，并且要发现规则在没有提示的情况下发生了变化。",
            "principle": "只根据正确或错误的反馈，学习隐藏的分类规则（Grant & Berg, 1948）。",
            "projectorOutput": "平均错误总数、每个已完成分类中的错误数（颜色、形状、数量，各两次）、持续性错误数、完成分类数、完成第一个分类所用的卡片数，以及连续正确后又丢失规则的次数（Heaton 所说的“不能维持完整分类”，failures to maintain set）。",
            "lectureHallFit": "学生按自己的节奏完成，感受与反应时任务不同。规则在没有提示的情况下改变，很适合在讲解时引出定势转换和持续性反应（Milner, 1963），前提是事先没有人提到这一点。",
            "resultHint": "错误总数是分错的卡片数。每完成一个分类，规则就会在没有提示的情况下改变，所以每次改变几乎都难免出错一次。持续性错误是指规则已经不对，却仍按它分类而造成的错误，通常是刚刚失效的那条规则；第一次看到“错误”之后多快放弃旧规则，体现了灵活性。完成分类数是指 6 个规则阶段（颜色、形状、数量，各两次）中你完成了几个。"
        },
        "symbol_digit_substitution": {
            "studentAction": "学生对照始终可见的对照表，尽快找出每个符号对应的数字。",
            "principle": "加工速度反映的是多种相互配合的操作，而不是单一的纯粹过程。",
            "projectorOutput": "正确替换数、正确率、反应时中位数，以及后期相对于前期的变慢程度。",
            "lectureHallFit": "用时短，人人都能参加，人数多时也容易统计结果。",
            "resultHint": "“正确”（正确替换的个数）和反应时中位数反映加工速度，也就是把符号与数字对应起来有多快。后期 − 前期反应时比较后一半与前一半：数值在零左右或低于零很常见，因为对应关系越来越熟悉；数值明显为正，说明反应变慢了。"
        },
        "false_consensus": {
            "studentAction": "学生回答四道固定的日常偏好题（去海边还是去山里度假，看书还是看电影，在上午还是晚上开始做一件小事，一小时空闲时间独自度过还是和别人一起），每题选择选项 A 或 B。每次选择后，估计今天全班做这个任务的人中有百分之多少会选择选项 A，把自己也算进去（0 到 100 的整数）。每道题都可以跳过。",
            "principle": "四道关于个人偏好的简短问题，每题之后估计全班的选择。",
            "projectorOutput": "公布后显示四张单独的卡片，每题一张：选择 A 的人和选择 B 的人各自对选项 A 所占比例的平均估计，用 0–100% 轴上的条形表示，并标出人数；两者之差（选 A 者减选 B 者），以百分点表示，附 Welch 区间；全班完整回答中实际选择 A 的比例，用虚线表示。各题之间不作平均。",
            "lectureHallFit": "二到四分钟，按自己的节奏完成，手机竖屏即可。学生看到的任务名称是“选择与估计”。任务依据 Ross、Greene 和 House（1977）的虚假一致性效应，四道偏好题为自编，未经检验，也尚未做过预实验。每道题的比较组由学生自己的选择形成，所以差值描述的只是本班的情况，不是随机分组得到的效应；如果多数人的选择很集中，其中一组可能人数很少，甚至没有人。服务器平衡四种题目顺序，以及每道题中哪个选项排在前面。讨论要点：为什么比较两个选择组的估计，而不是把估计与实际比例作比较；除了自己的选择，还有什么会影响估计；为什么一个回答不能说明一个人的稳定特点。",
            "resultHint": "与作出不同选择的人相比，人们往往认为自己的选择更普遍。两个选择组之间的这种差异称为虚假一致性效应。因此，这里比较的是选 A 者和选 B 者如何估计同一个比例，即选择 A 的比例。参考线显示全班完整回答中的实际比例。对他人的了解、自己的经历和群体的构成也可能影响估计。仅凭一个回答，不能推断出稳定的特质，也不能推断一个人总体上不理性。",
            "teachingNote": "预留 2 到 4 分钟，先让学生各自回答，不讨论。之后逐题比较选 A 者和选 B 者的估计。人数少的选择组可能波动很大。全班的实际分布是另一个参照。与作出不同选择的人相比，人们往往认为自己的选择更普遍；两个选择组之间的这种差异称为虚假一致性效应。参考线显示全班完整回答中的实际比例。对他人的了解、自己的经历和群体的构成也可能影响估计。仅凭一个回答，不能推断出稳定的特质，也不能推断一个人总体上不理性。",
            "discussionQuestions": [
                "在哪些问题上，选 A 者估计的 A 的比例高于选 B 者？差异有多大？",
                "为什么把两个选择组相互比较，而不是把每个估计与实际比例作比较？",
                "除了自己的选择，还有什么可能影响估计：对全班的了解、自己的经历，还是群体的构成？",
                "为什么选择组人数很少或相差悬殊时，差值会大幅波动？"
            ]
        },
        "allais_choices": {
            "studentAction": "学生先回答一道关于概率的理解题（20%、50% 或 80%；答错后给出更正，可以再答一次；第二次答错或跳过，实验结束，不进入决定部分）。然后在假想的金钱方案之间作两次选择：A（确定得到 1,000,000 欧元）或 B（89% 得到 1,000,000 欧元，10% 得到 5,000,000 欧元，1% 得到 0 欧元）；C（11% 得到 1,000,000 欧元）或 D（10% 得到 5,000,000 欧元）。每次也可以选“两者同样有吸引力”或跳过，用“保存决定”保存。两次选择的顺序，以及第一张卡片上显示哪个方案，都在全班范围内平衡。",
            "principle": "在假想的金钱方案之间作两次选择。",
            "projectorOutput": "公布后显示：主要结果是两次都作出明确选择的人中，经典 Allais 组合 A 和 D 的比例（Wilson 区间）；相反的组合 B 和 C 单独列为一行和一个条形，从不与前者相加。四种组合 AC、AD、BC 和 BD 用条形表示，并标出 n。旁边是所有完整回答组合的 3 × 3 表格（A、B 或同样有吸引力，对 C、D 或同样有吸引力），每格给出人数及其占全部完整记录的比例。另有一行列出：完整的记录、两次都明确选择的记录、至少有一次选“同样有吸引力”的记录，以及跳过了决定的记录。没有答对理解题的参与记录，列在未计入主要结果的原因中。“讲解”面板把两个决定放在同样的 100 种情况上显示，第二步再给出四个金额期望值。不给出“非理性”选择的总比例，也不对个人作诊断。",
            "lectureHallFit": "预计用时 2 到 4 分钟，讨论另计；可用笔记本电脑，也可用手机竖屏。学生看到的任务名称是“两次选择”；Allais、独立性公理和期望值这几个词在公布之前不会出现。请让学生分清概率和金额，但不要透露之后要比较的组合。在 Allais 任务中，学生要选择两次。之后先讨论观察到的组合，再讨论结果的共同改动，最后讨论金额期望值。觉得两者没有差别，也是允许的回答。依据 Allais（1953），采用经典的概率结构，文字自编，金额为假想的欧元；所有收益都只是设想，不付钱，也不会真的抽奖。服务器分配两次选择的顺序（先 A 或 B，还是先 C 或 D），每两人一组随机平衡；在每种顺序内，再分配每对方案中哪一个放在第一张卡片上，同样每两人一组单独平衡。字母 A 到 D 始终对应各自的内容。有效的记录对两次选择都有回答（“两者同样有吸引力”算作回答，跳过算作缺失）；决定用时只作描述性记录，不会因为用时而排除任何人。德语和英语的参与记录合并分析（金额和概率相同）；“方法与计数”部分列出各语言的参与记录数和材料版本。公布后，数据收集即结束。另一个版本“重复的成对选择”（非传递性，依据 Tversky, 1969）在任务库中是单独的任务：它从不接在本任务之后，结果也从不与本任务合并。",
            "resultHint": "在 Allais 的比较中，两个方案里发生改变的是同样的 89 种情况（共 100 种）。期望效用理论的独立性公理要求，这种共同改动不应颠倒两个方案的偏好顺序。有些人选择 A 和 D，这就是经典的 Allais 组合。金额期望值是另一回事：偏好确定收益的人，并不因此就违背期望效用理论。仅凭两个回答，不能笼统地评价一个人有多理性。",
            "teachingNote": "在 Allais 的比较中，两个方案里发生改变的是同样的 89 种情况（共 100 种）。期望效用理论的独立性公理要求，这种共同改动不应颠倒两个方案的偏好顺序。有些人选择 A 和 D，这就是经典的 Allais 组合。金额期望值是另一回事：偏好确定收益的人，并不因此就违背期望效用理论。仅凭两个回答，不能笼统地评价一个人有多理性。",
            "discussionQuestions": [
                "全班选择了哪些组合？有多少人选择 A 和 D，有多少人选择 B 和 C？",
                "把两个决定放在同样的 100 种情况上看，它们有什么共同之处？按照期望效用理论，为什么这种共同改动不应颠倒偏好顺序？",
                "既然 B 的金额期望值更高，为什么偏好确定的 1,000,000 欧元仍然可以符合期望效用理论？",
                "为什么仅凭两个回答，不能判断一个人有多理性？"
            ]
        },
        "repeated_pair_choices": {
            "studentAction": "学生比较两个假想的方案，共 40 次：五种固定的彩票（从 24 种情况中有 7 种得到 5.00 欧元，到 24 种中有 11 种得到 4.00 欧元，其余为 0 欧元），两两组成方案对，每对出现四次，分四个环节，每个环节十次。每张卡片显示金额、24 种情况中有几种得到这笔钱、几种得到 0 欧元，并用饼图表示中奖的情况。每次选择一个方案、“两者同样有吸引力”或“跳过此决定”，用“保存决定”确认；没有时间限制，没有反馈，不实际付钱。开始前先回答 Allais 任务“两次选择”中的理解题（答错可以再答一次）。",
            "principle": "在两个假想的方案之间反复选择，每个方案都有一个金额和一个概率。",
            "projectorOutput": "公布后显示：在有可判定三元组的人中，至少有一个有向循环的人所占的比例（Wilson 区间）；完成全部任务的人数、有可判定三元组的人数和出现循环的人数；已检验的三元组数，与观察到的循环数一起列出。每个方案对中选择较高金额的回答比例（条形按两种彩票相距的远近排列，附 t 区间），旁边是每个方案对全部回答的表格（金额较高、概率较高、同样有吸引力、已跳过），并注明：全班多数选择中的循环不是个人的循环。",
            "lectureHallFit": "预计用时 5 到 8 分钟，介绍另计；可用笔记本电脑，也可用手机竖屏。这是第 22 项的另一个版本：默认使用 Allais 任务“两次选择”（两次彩票选择，2 到 4 分钟）。请为这个版本单独创建场次；它从不接在 Allais 任务的决定之后，结果、版本和时长都分开保存，从不合并。学生看到的任务名称是“重复的成对选择”；非传递性和循环这两个词，以及五种彩票的结构（依据 Tversky, 1969, 表 1，改用欧元），在公布之前不会出现。每台设备根据保存的随机种子生成顺序：四个环节，每个环节十次；每个方案对在每个环节出现一次，在整个任务中左右两侧各出现两次，同一方案对不会在环节交界处接连出现。一个方案对的 4 次回答中，至少有 3 次明确选择同一彩票，方向才算确定；只有三个方向都已确定的三元组才检验是否有有向循环，因此方向未确定的方案对既不算传递，也不算非传递。这个简短的屏幕版本减少了重复次数，并以数字显示概率；它是新的改编版，结果可能与原实验明显不同。请让学生分清概率和金额，但不要透露之后的模式；觉得两者没有差别，也是允许的回答。金额、概率和分析方法都是固定的；如有改动，就是新的材料版本。",
            "resultHint": "计算方法：对一个方案对的四次回答中，至少三次选择了同一方案，这个方案对就有方向，否则方向未确定。由三个方案组成的三元组，只有三个方向都已确定时才检验；有向循环是指 A 优先于 B，B 优先于 C，C 又优先于 A。方向未确定的方案对既不算前后一致，也不算循环。",
            "teachingNote": "重复作决定可能产生有向循环。随机波动、觉得两个方案没有差别，以及权衡方式的变化，也可能产生这种模式。这个简短的任务只描述选择模式，不能证明任何人具有稳定的非传递性。一个方案对的 4 次回答中，至少有 3 次明确选择同一彩票，方向才算确定；只检验三个方向都已确定的三元组；已检验的三元组数和观察到的循环数总是一起报告。全班多数选择中出现的循环，不是某一个人的循环。Tversky（1969）描述过一些参与者的循环：在相邻的彩票之间按金额选择，在相距较远的彩票之间按中奖概率选择。",
            "discussionQuestions": [
                "为什么四次选择中至少要有三次相同，方案对才有方向？二比二时，什么是未确定的？",
                "除了非传递的偏好，还有哪些原因可能使一个人的回答出现有向循环？",
                "为什么不能把全班多数选择中的循环看作某一个人的循环？",
                "在相邻的彩票之间和相距较远的彩票之间，选择有什么不同？背后可能是怎样的权衡？"
            ]
        },
        "mere_exposure": {
            "studentAction": "学生先观看抽象的灰色图形，约一分钟，共 40 次短暂呈现，不需要操作（每个图形 1 秒，随后 0.5 秒空白）。然后按新的顺序，对全部十二个图形各评定一次，使用七级量表，从“完全不喜欢”（1）、“一般”（4）到“非常喜欢”（7），点击“保存评定”或“跳过此图形”。评定之前，四个图形呈现过八次，四个呈现过两次，另外四个没有呈现过。",
            "principle": "观看抽象图形，并凭个人感觉评定。",
            "projectorOutput": "主要结果是喜好程度的差值（先前呈现八次减没有呈现过，以量表分表示），取个人差值的全班平均数，附区间。一张图，用 1–7 的固定轴显示先前呈现 0、2 和 8 次后的平均评定，来自同一批有效的参与者（每个点下方标出 n）；一到四人时附人数较少的提示；以量表分表示的配对统计；已开始、已完成和有效的参与记录各有多少，以及无效的原因（观看阶段受到干扰、缺少评定、重复参与）。公布后还可以点击“显示图形”：十二个图形按组列出，附轮换表，不显示评定。控制台上另有：“方法与计数”部分（每种材料轮换方式的有效人数和平均差值、评定齐全的参与记录、各类干扰的次数、呈现时长超出 1000 ± 100 ms 的图形、实测的图形呈现时长、跳过的评定、所有评定都相同的人、观看阶段之后的中断、重复的参与记录、各语言的参与记录）；公布后还有每个图形在先前呈现 0、2 和 8 次后的全班平均数。",
            "lectureHallFit": "预计用时 3 到 5 分钟，其中观看阶段约一分钟。不要事先展示图形，重复次数的安排也要到公布时再说明。效应可能很小，可能不一致，重复次数多时甚至可能相反。学生看到的任务名称是“观看图形”。在观看阶段，学生只需要看，所以请提醒学生让页面保持在前台，不要熄屏（在浏览器允许时，应用会让屏幕保持常亮）：页面切到后台、其他窗口切到前面、窗口大小或缩放比例改变，或者某个图形的呈现时长与规定的 1000 毫秒相差超过 100 毫秒，本次实验都会标记为受到干扰；任务可以做完，但不能用于比较。十二个图形是 Classperiment 按规格自行制作的多边形（材料版本 shapes-12 v1，在浅色和深色主题中都是白底深灰；不使用外部图片或常模）。服务器平衡哪一组固定的四个图形呈现 0、2 或 8 次（三种材料轮换方式，每三人一组随机平衡），使个别图形的特点尽量少影响比较；轮换只是一种平衡措施，不是把参与者分成三组。个人数值要求观看阶段完整且未受干扰，并且十二个评定齐全；跳过的评定按缺失处理，从不填补。德语和英语的参与记录合并分析（图形不涉及语言）。同一设备在同一场次的同一轮中再次参与，单独计数。经典文献：Zajonc（1968）, Attitudinal effects of mere exposure, Journal of Personality and Social Psychology 9 (2, Pt. 2), https://doi.org/10.1037/h0025848；其前身是 Zajonc 1965 年的技术报告（University of Michigan, https://cdn.isr.umich.edu/pubFiles/historicPublications/Theattitudinaleffects_2360_.PDF）。这两份文献都没有验证过本任务自制的多边形和较短的参数；这个版本尚未做过预实验。",
            "resultHint": "对于一开始不熟悉的刺激，反复接触可能改变人们对它的喜好程度。这里，同样的图形对不同的人呈现的次数不同，使个别图形的特点尽量少影响不同次数之间的比较。先前呈现八次与没有呈现过之间的差值为正，符合单纯曝光效应。原本的喜好、注意、熟悉感和厌倦都可能改变结果的模式。仅凭这个简短的任务，不能确切说明一个人有多容易受影响。",
            "teachingNote": "对于一开始不熟悉的刺激，反复接触可能改变人们对它的喜好程度。这里，同样的图形对不同的人呈现的次数不同，使个别图形的特点尽量少影响不同次数之间的比较。先前呈现八次与没有呈现过之间的差值为正，符合单纯曝光效应。原本的喜好、注意、熟悉感和厌倦都可能改变结果的模式。仅凭这个简短的任务，不能确切说明一个人有多容易受影响。",
            "discussionQuestions": [
                "为什么同一个图形对不同的人呈现 0、2 或 8 次，而每个人仍然都会经历这三种次数？",
                "除了重复，还有什么会使一个图形更讨人喜欢或更不讨人喜欢，例如它的形状、注意、熟悉感或厌倦？",
                "为什么全班平均数比一个人的差值更能说明问题？为什么仅凭这个简短的任务，不能判断一个人有多容易受影响？"
            ]
        },
        "ease_of_retrieval": {
            "studentAction": "学生先读到一条说明：回忆三个或八个不同的日常事例，事例中自己明确坚持了自己的意愿（每人得到两个数目中的一个，随机分配）。点击开始后，在最多两分钟内，在恰好三个或八个带编号的输入框中，为每个事例输入一个简短的关键词。然后作一次自我评定（“我会明确坚持自己的意愿”，1–7），再在单独的一页上评定回忆有多容易或多困难（1–7）。关键词只留在设备上，绝不显示，也绝不保存。",
            "principle": "回忆几个日常生活中的事例，然后回答两个简短的问题。",
            "projectorOutput": "公布后显示两张独立的条形图，坐标轴固定为 1–7：一张按版本（3 个或 8 个事例）显示此刻的自我评定，另一张按版本显示回忆的容易程度。每张图都有各组平均数及其 t 置信区间，每个条形下方标出回答数，图的上方是观察到的差值（三个 − 八个，以量表分计）及其 Welch 置信区间。缺少一个版本时，只显示另一个版本的数值，并提示暂时无法比较；某个版本只有一到四个回答时，显示人数较少的提示。控制台中有一张按版本分列的表格（已分配、已开始、已完成、已有回答、已输入的关键词、达到要求的数目、回忆用时、填满所有输入框后继续、提前继续、时间用完、中断，另附一行未中断的参与记录的自我评定，以及各语言的参与记录），还有“方法与计数”部分。这些数字不会合并成一个总分。",
            "lectureHallFit": "预留 3 到 5 分钟。请不要让全班一起收集事例，也不要对想起的事例数作任何反馈。真正的问题是：要求回忆的事例数不同，两组的自我评定是否也不同。还要看一看，要求较多的一组是否确实觉得回忆更难。学生看到的任务名称是“回忆与判断”。首次开始时，服务器分配三个或八个事例，每两人一组随机平衡（两组人数最多相差一人）；版本名称只在内部使用，两种说明只有数目不同。3 / 8、两分钟的时限和两个问题都是固定的；更接近原实验的 6 / 12 需要另做一个更长的任务版本。点击“开始回忆”后开始计时；页面切到后台或窗口失去焦点时继续计时（会作标记，绝不排除），到 0 时输入框关闭。填满所有输入框后即可继续；点击“暂时想不出更多了，继续”随时可以继续；时间到了以后，输入框空着也可以继续。去掉首尾空格后有 3 到 120 个字符，输入框就算已填写，内容绝不评判。回忆期间，关键词保留在浏览器标签页中，离开该页面时即丢弃：结果、导出文件和任何网络请求中都没有关键词。结果按分配的版本分析（八个输入框中只填了三个的人仍属于八个事例的一组），跳过的回答算作缺失，绝不当作低分，两个问题各有自己的回答数。等完成人数与开始人数一致后再公布结果：公布后不再收集数据，还在回答第二个问题的学生不会计入。依据 Tversky 和 Kahneman（1973）以及 Schwarz 等人（1991，六个或十二个事例）。本任务是用三个或八个事例、限时 120 秒的简短改编版，未经验证，因此回忆的容易程度没有差异，或者全班的效应较弱，都是很有可能的。",
            "resultHint": "回忆时，想到的事例本身，以及想起它们有多容易的感觉，都可能影响判断。经典研究比较过六个和十二个事例等情况，本实验的简短版本要求回忆三个或八个。如果回忆三个事例更容易，之后的自我评定也更高，就与“依据提取的容易程度作判断”这一解释相符。时间压力、实际想起的事例数，以及觉得自己达到了要求，也可能起作用。单次结果不能说明你有什么稳定的特点。",
            "teachingNote": "回忆时，想到的事例本身，以及想起它们有多容易的感觉，都可能影响判断。经典研究比较过六个和十二个事例等情况，本实验的简短版本要求回忆三个或八个。如果回忆三个事例更容易，之后的自我评定也更高，就与“依据提取的容易程度作判断”这一解释相符。时间压力、实际想起的事例数，以及觉得自己达到了要求，也可能起作用。自我评定的差值要与容易程度的差值放在一起看：如果两组觉得回忆同样容易，说明在这个班上，回忆难度可能没有像预期那样拉开。单次结果不能说明一个人有什么稳定的特点。",
            "discussionQuestions": [
                "为什么先作自我评定，之后才在单独的一页上询问回忆的容易程度？",
                "如果两组的回忆容易程度几乎没有差别，这对比较两组的自我评定意味着什么？",
                "除了回忆的容易程度，还有什么可能使两组的自我评定不同？例如时间压力、想起的事例数，或者是否达到了要求的数目。"
            ]
        },
        "visual_masking": {
            "studentAction": "学生注视浅色区域中央的圆点。一个黑色的 T 出现约 33 毫秒，横杠朝上、朝右、朝下或朝左。T 消失后 0、50 或 150 毫秒，同一位置可能出现黑色线条，持续 100 毫秒，也可能什么都不出现。在所有条件下，T 消失后 300 毫秒都会出现四个选项框（四个方向的 T，排成 2 × 2：朝上、朝右、朝下、朝左，对应数字 1–4）。学生在 2 秒内选择看到的 T，以第一次选择为准。先做 8 个有反馈的练习试次，然后是 64 个试次，分两个区组，每个 32 个试次，中间短暂休息。",
            "principle": "辨认短暂出现的图形朝哪个方向。",
            "projectorOutput": "在 0–100% 的固定坐标轴上有四个点：“无掩蔽”是单独的对照点，旁边是用线连接的“0 ms”“50 ms”和“150 ms”三个点（从 T 消失到掩蔽刺激出现的间隔，即 ISI；作为等距的类别显示，并标出毫秒数）。每个点都是个人正确率（四个方向的未加权平均数）的全班平均数，四个点来自完全相同的学生（每个条件至少 12 个有效回答，每个方向至少 2 个），并附 95% 置信区间、25% 处的虚线（四个选项时的随机水平），以及每人一条浅色细线（只在控制台和大屏幕上显示，绝不发布）。曲线平坦或非单调时照原样显示，不作任何拟合。主要结果是掩蔽效应，即无掩蔽 − ISI 0，以百分点计，附 t 置信区间；配对比较图显示的是同一个差值。图的下方（大屏幕上在图的旁边）是各条件的全班合计（有效回答、未及时回答，以及漏答在技术上正常的试次中所占的比例）。只有一名可分析的参与者时，标明是单个观察值；不足 10 人时显示人数较少的提示；从两人起，如果掩蔽效应的置信区间下限不大于 0，则显示“本轮未显示出明显的辨认下降”。控制台中有几张卡片，列出四个条件的全班正确率、各条件的漏答比例和技术故障，还有“方法与计数”部分（按原因和条件列出的技术故障，T 的实测呈现时间、SOA 和选项框出现的时刻，帧率）。",
            "lectureHallFit": "预留 3 到 5 分钟，讨论另计。可用笔记本电脑，也可用竖屏手机（窗口宽 336 px 即可；窗口横向且较矮时，选项框显示在刺激区域旁边）。请让学生把设备放稳，关闭其他窗口和省电模式：低于每秒 50 帧时，区组不会开始。学生看到的任务名称是“辨认短暂出现的图形”。材料由应用自己绘制（不使用图片库）：T 由两条 4 px 宽的平头线条组成（以中心为原点，横杠从（−12, −12）到（12, −12），竖杠从（0, −12）到（0, 12），单位为 CSS px），在浅色和深色主题下都是 #EEEEEE 底色上的黑色图形，刺激区域固定为 320 × 320 CSS px。每个掩蔽图由 32 条 24 × 4 px 的黑色线条组成，0°、45°、90° 和 135° 各 8 条，线条中心在两个坐标轴上都落在 [−22, 22] 内的整像素上（因此所有线条都在中央 72 × 72 的正方形内），并且至少有 12 条线条的中线穿过中央 28 × 28 的目标区域。每次参与都从带随机种子的生成器（生成器 msk-gen-1，材料 msk-mat-1）得到 16 个掩蔽图：每个掩蔽图在每种掩蔽条件下各出现一次，另有一个无掩蔽试次以它作为排序编号；与它搭配的 T 的方向在四种条件之间轮换，因此没有哪个掩蔽图固定对应某个间隔。T 的呈现时间取最接近 33.3 毫秒的整数帧（60 Hz 时 2 帧，120 Hz 时 4 帧，144 Hz 时 5 帧 = 34.7 毫秒）；ISI、掩蔽刺激（100 毫秒）和到回答之前的 300 毫秒也各取整数帧。SOA（从 T 出现到掩蔽刺激出现）等于 T 的呈现时间加 ISI，在 60 Hz、ISI 为 50 毫秒时是 83.3 毫秒。从注视点到回答结束期间页面切到后台，从 T 出现到选项框出现期间窗口、缩放比例或屏幕方向改变，或者这段时间内帧不规则，该试次就因技术原因无效；它不会重做，既不算正确，也不算错误。有效回答是指在 2 秒内作出的选择；漏答单独列出，绝不当作猜测。每个条件至少有 12 个有效回答、每个方向至少有 2 个的人才进入比较；一个条件的正确率是四个方向正确率的未加权平均数。依据 Turvey（1973, Psychological Review 80, 1–52, https://doi.org/10.1037/h0033872），这是模式掩蔽的标准实验文献；关于掩蔽函数的不同形式，参见 Breitmeyer（2008, Advances in Cognitive Psychology）；关于浏览器计时的局限，参见 Bridges 等人（2020, PeerJ 8:e9414, https://doi.org/10.7717/peerj.9414）：帧数据反映的是浏览器的显示安排，不是屏幕实际发出的光。T、掩蔽图和试次数都是 Classperiment 自己的教学材料；这种自制掩蔽图的强度还有待在使用中检验，前向掩蔽和元对比掩蔽（metacontrast）不在本版本之内。",
            "resultHint": "在图形之后才出现的刺激，也可能使这个图形更难辨认。这里用空间上与图形重叠的线条作掩蔽刺激，把三种时间间隔与无掩蔽的对照条件作比较。结果的强弱和曲线的形状取决于目标、掩蔽刺激、间隔和显示方式。本轮实验不检验无意识加工。",
            "teachingNote": "在图形之后才出现的刺激，也可能使这个图形更难辨认。这里用空间上与图形重叠的线条作掩蔽刺激，把三种时间间隔与无掩蔽的对照条件作比较。结果的强弱和曲线的形状取决于目标、掩蔽刺激、间隔和显示方式。本轮实验不检验无意识加工。",
            "discussionQuestions": [
                "ISI 从目标消失时算起，SOA 从目标出现时算起，为什么必须把两者分开？",
                "无掩蔽的对照条件说明什么？",
                "如果掩蔽刺激更密，或者 T 呈现得更久，结果可能怎样变化？"
            ]
        },
        "line_bisection": {
            "studentAction": "学生在 320 × 320 CSS px 的灰色区域左下方或右下方按“就绪”，松开后 250 毫秒出现一条黑色水平线段（长 120、180 或 240 px，中点位于两个位置之一），要在 10 秒内标出它的中点。默认设置（版本 1.1）下，第一次点击放置一个标记，可以拖动它，或再次点击来移动它，然后选择“确认”（最多 20 秒）；将“标记方式”设为 0 时，以第一次点击为准（版本 1.0）。先做 4 条练习线段，只反馈“已记录标记”；然后是 24 条线段，不反馈标得准不准。",
            "principle": "尽可能准确地标出水平线段的中点。",
            "projectorOutput": "每名可分析参与者的平均带符号偏差显示为横条上的一个点，横条中间是加粗的零线（“中点 = 0%”），标注为“左 ← 偏差占线段全长的 % → 右”；全班平均数及其 95% 置信区间是主要结果。另有一张图按线段长度（120、180、240 px）显示带符号偏差和零线，旁边是各长度的绝对偏差。所有数值都来自相同的参与者（长度和位置的每种组合中，4 个标记至少有 3 个有效，并且“就绪”在左侧和在右侧时都有）。图的下方是各长度的全班合计（有效标记、未标记、技术故障）。只有一名可分析的参与者时，结果只是初步观察；二到九人时显示人数较少的提示；从两人起，有一句话说明全班平均数偏向哪一侧。如果所有数值都在 ±5% 以内（并且全班平均数的置信区间没有使横条超出 ±10%），会注明坐标轴经过大幅放大。控制台中的“方法与计数”部分列出所用的标记数和人数、未标记的线段、按原因列出的技术故障、点在线段区域之外的次数、半像素校正、操作方式和“就绪”按钮的位置（作为背景信息），以及各参与记录的标记方式；使用可移动标记时，还列出移动过的标记所占的比例、平均移动量，以及到 20 秒时限时计入的标记。",
            "lectureHallFit": "连同说明预留 2 到 3 分钟，讨论另计（回答较慢，或按“就绪”之前停顿较长，时间会更长：如果每个标记都用满 20 秒，最多约 11 分钟；将“标记方式”设为 0 时，如果每条线段都用满 10 秒，最多约 6 分钟）。学生需要鼠标、触控板、触控笔或触摸屏；笔记本电脑和竖屏手机都可以（窗口横向且较矮时，会提示空间不足），整个区域必须可见。请让学生始终用同一只手和同一种操作方式。默认的标记方式（版本 1.1）下，点击线段会放置一个标记，学生可以拖动它，或再次点击来移动它，然后选择“确认”（最多 20 秒；时间到了以后，以标记所在的位置为准）。将“标记方式”设为 0，就恢复为版本 1.0，以第一次点击为准。学生看到的任务名称是“标出中点”。图形由应用自己生成，没有图片文件：区域 320 × 320 CSS px（#EEEEEE），一条粗 2 px 的黑色线段位于 y = 130，长 120、180 或 240 px，中点位于 x = 144 或 176（在区域中心两侧各 16 px），“就绪”按钮位于（40, 270）或（280, 270）；3 种长度 × 2 个中点位置 × 2 个“就绪”位置 × 2 = 24 条线段，顺序因人而异（相同的长度或相同的“就绪”位置最多连续出现三次）。CSS 像素是名义上的屏幕尺寸，不是厘米，也不是视角度数。带符号偏差 = 100 ×（标记位置 − 真正中点）/ 线段长度（左侧为负，两端为 −50% 和 +50%）；每人在每种组合内，两个“就绪”位置的权重相等，然后六种组合的权重相等。鼠标和触控笔的坐标如果落在设备像素的边缘，就移到该像素的中心（半个设备像素），以免像素边缘的取值规则被误当作向左的偏差；CSV 中两个数值都保留。线段显示期间，如果页面切到后台，或者窗口、缩放比例或屏幕方向改变，这条线段就因技术原因无效（不会重做）；缺失和中断的线段绝不按 0 计算。依据 Mitchell、Kandt 和 McIntosh（2022，假性忽视的在线测量）以及 Jewell 和 McCourt（2000，元分析）；不采用任何诊断常模，本任务也绝不发布到排行。",
            "resultHint": "很多人标出的中点略微偏左，这种小偏差称为假性忽视（pseudoneglect）。你的数值是带符号偏差的平均数，以占线段长度的百分比表示（负值 = 在真正中点的左侧）。在短短一轮实验中，它同样可能为零或偏右；它不能说明对某一侧空间的注意，也不能说明任何临床特征。",
            "teachingNote": "在线段二等分任务中，研究者常常发现轻微的向左偏差，称为假性忽视（pseudoneglect）。偏差的大小取决于任务、显示方式和操作方式。在这样短短一轮实验中，平均数也可能为零或偏右。全班平均数和个人估计的离散程度回答的是不同的问题。",
            "discussionQuestions": [
                "为什么要用偏差除以线段长度？同样的像素偏移，在较短的线段上影响会不会更大？",
                "为什么“就绪”按钮有时在左、有时在右？为什么线段的中点并不总在区域的中心？",
                "全班平均数说明什么？各个点的离散程度说明什么？为什么两者都不能用来判断某一个人？"
            ]
        },
        "weather_prediction": {
            "studentAction": "四张黑色符号卡片（圆形、三角形、正方形、加号）各有固定位置，每次出现其中一到三张。学生用左侧或右侧的回答预测晴天或雨天（F / J 键或点击，最多 2.5 秒），每次预测后都会看到当天的天气。先用一张星形卡片做四个练习试次，然后是 112 次预测，分四个区组，每个 28 次，前三个区组之后各休息一次。同样的卡片可能对应不同的天气：14 种组合各有自己固定的晴天概率。",
            "principle": "从经验中学习概率。",
            "projectorOutput": "公布后显示各区组中选择较常见类别的比例：0–100% 坐标轴上有四个点，每个点是个人区组比例的等权平均数，附 95% t 置信区间，另有一条 50% 线和每人一条浅色连线。计入的是参与记录完整，并且在每个区组中至少回答了 18 个试次的人（两种天气同样常见的试次不算在内）。主要结果是个人差值（区组 4 − 区组 1）的平均数，以百分点计，附 t 置信区间。其下单独显示各区组猜中当天天气的比例，计入的是至少回答了 84 次预测的人，n 单独标出，另有一条 50% 线，并标出“始终选择较常见的类别”这一规则在全部 112 次预测中的 67.9%。还会列出区组 4 高于、等于和低于区组 1 的人数，不作评价。只有一人时是单个观察值，二到九人时显示人数较少的提示。投影模式中有一个按钮，可以显示 14 种组合的概率表。控制台中有各区组的全班合计、卡片、附有原因的计数行和“方法与计数”部分。",
            "lectureHallFit": "预留 5 到 8 分钟，休息、介绍和讨论另计；可用笔记本电脑和竖屏手机。学生看到的任务名称是“根据线索预测天气”；概率表、两个指标和多数规则在公布之前都不显示。服务器为每台设备分配四个符号与内部线索 1 到 4 的 24 种对应方式之一（编制权重 −2、−1、+1、+2；P（晴天）=（4 + 权重之和）/ 8），每 24 人一组随机平衡；“晴天”在哪一侧，每两人一组随机平衡。屏幕位置跟随符号，因此在全班范围内，每个权重在每个位置上出现得同样多。14 种组合（不会一张卡片都没有，也不会四张都有）各出现 8 次，晴天次数与概率表完全一致（56 次晴天，56 次雨天；两种 50/50 的组合共 16 个试次）。每个区组包含每种组合各两次，晴天和雨天各 14 天；同一组合不会连续出现两次，同样的天气最多连续四天，跨越休息时也是如此。整个顺序在开始之前由一个随机种子生成，回答不会改变或重复任何一天的天气。一个试次包括：300 毫秒注视点；卡片和两个回答区域，直到作出回答或满 2,500 毫秒；700 毫秒当天的天气（“今天：晴天”，附“预测对了”或“今天的天气与预测不同”，超时则显示“没有作出预测”）；200 毫秒空屏。总共最多 3.7 秒，超时不会延长试次。回答从卡片出现后 150 毫秒起有效，并且只计入此后按下的键。唯一显示的进度是“预测 n / 112”。主要指标是：只要预测的是该组合较常见的类别，就算符合，不论当天天气如何；猜中当天天气的比例则包括两种 50/50 的组合。试次进行中，如果页面切到后台、其他窗口切到前面，或者窗口大小或缩放比例改变，本次实验就会中断并结束（单独计数，不计入任何图）；重新加载后再次开始，或同一设备在同一场次中之后再做，都算作重复学习。不会因为正确率低或曲线下降而排除任何人。CSV 包含分配方式、随机种子、材料版本、各区组数值，以及以编码文本保存的每个试次（解码方法见教师指南）。依据 Knowlton、Squire 和 Gluck（1994）；符号、概率表和 112 个试次是 Classperiment 自己的教学改编，没有常模。曲线上升既可能来自有意识的规则，也可能来自其他学习策略；本任务既不能单独测量内隐记忆，也不能测量神经系统疾病。",
            "resultHint": "概率学习是指：尽管单次反馈时有变化，仍然依据长期的关系作判断。好的预测今天也可能出错。因此，请把选择较常见类别的比例与猜中当天实际天气的比例比较一下。在这个任务中，有意识地使用规则也可能有帮助。",
            "teachingNote": "概率学习是指：尽管单次反馈时有变化，仍然依据长期的关系作判断。好的预测今天也可能出错。可以把选择较常见类别的比例与猜中当天实际天气的比例作比较：在每一套预先排好的顺序中，“始终选择较常见的类别”这一规则都恰好猜中 112 天中的 76 天（67.9%），而按第一个指标，它 100% 符合。在这个任务中，有意识地使用规则也可能有帮助。曲线上升说明从经验中学到了东西，但仅凭这一点，不能认定存在一个独立的内隐记忆系统。曲线平坦或下降同样是一种结果，会照原样显示。",
            "discussionQuestions": [
                "为什么好的预测在某一天仍然可能出错？",
                "为什么选择较常见类别的比例与猜中当天天气的比例不一样？",
                "哪些策略可能使曲线上升：有意识的规则、对个别组合的记忆，还是对卡片的感觉？"
            ]
        },
        "evaluative_conditioning": {
            "studentAction": "学生先用虚构的名字 Dako 试用一次评定量表。然后评定六个虚构的名字（Ranu、Tovi、Lefa、Meko、Suna、Vepi），用七个按钮，从 −3（非常不愉快）到 +3（非常愉快），每个最多 6 秒。接着观看 48 次名字与词语的配对，分两半，每半约一分钟，中间短暂休息（每次配对 2.4 秒：注视点、名字、名字和下方的一个词、空屏）。之后重新评定这六个名字，用同一个量表评定 12 个词（每个最多 4 秒），并回答哪类词最常和各个名字一起出现（每题最多 6 秒）。",
            "principle": "评定虚构的名字，观看名字与词语一起出现，然后重新评定这些名字。",
            "projectorOutput": "主要结果是个人差值的全班平均数：与愉快词配对的两个名字的平均变化，减去与不愉快词配对的两个名字的平均变化（配对后 − 配对前，以量表分计，范围 −12 到 +12），附 95% t 置信区间，每人权重相等，计入配对前后对这四个名字都作了评定的人；每人的差值显示为一个点，并有一条 0 线。主图在 −3 到 +3 的固定坐标轴上显示三条配对前后的连线（与愉快词、不愉快词和中性词配对的名字），全部来自六个名字都有评定的人（每条连线下方标出 n；有一行文字说明两种统计各包括哪些人）。控制台中还有一张图，只显示与愉快词和不愉快词配对的两类名字，计入对这四个名字都作了评定的人（人数较多），n 单独标出。卡片各有自己的 n：每类名字的平均变化；词语检查（愉快词、不愉快词和中性词的全班平均数）；与本人实际配对相符的归类回答。只有一人时标明是单个观察值，二到九人时显示人数较少的提示，平均数为 0 时有专门的一句说明；另外列出已开始、已完成和有效的参与记录数，以及未计入结果的各种原因。控制台中有“方法与计数”部分（两种计算基数、按原因列出的配对阶段中断、各部分的超时、按实际类别列出的归类回答、计时），公布后还显示每个词的全班平均数。",
            "lectureHallFit": "预留 3 到 5 分钟，讨论另计（如果每次评定都用满时间，最多约 6 分钟）。学生看到的任务名称是“名字与印象”；条件作用、词语类别，以及每人的名字与哪类词配对，公布后才会显示。本任务是依据 Levey 和 Martin（1975）的教学改编，原实验配对的是图片，这里用的是自编的虚构名字和未经常模评定的中文词语（材料版本 ec-word-zh-v1；愉快：喜悦、友谊、温暖、欢乐；不愉快：争吵、愤怒、厌恶、失望；中性：桌子、铅笔、开关、纸箱）；材料语言不同的场次显示相应语言的词语。配对清晰可见，因此察觉其中的规律、猜测任务的目的都可能起作用；本任务既不声称有阈下影响，也不声称能测量无意识的态度。服务器平衡哪两个名字与愉快词、哪两个与不愉快词、哪两个与中性词配对：设计方案中的 90 种分配方式由两个嵌套因素构成（三对名字的效价顺序，每六人一组随机平衡；在每种顺序内，名字如何分成三对，每 15 人一组随机平衡），因此每满 90 次开始，每种分配方式恰好出现一次。配对期间请让页面保持在前台：页面切到后台、其他窗口切到前面，或者窗口、缩放比例或屏幕方向改变，本次实验就会结束（之前的评定会保留；这条参与记录会计数，但不纳入分析）。如果浏览器允许，配对期间屏幕会保持常亮。评定时如果出现这类中断，该项目会重新显示一次。手机可以竖屏使用。在共用设备（机房电脑）上，同一浏览器用户配置中的后续参与算作重复。词表是自编的，没有常模：变化很小或完全没有变化都是可能的。",
            "resultHint": "反复配对可能影响人们对一个原本不熟悉的名字的评定。本轮实验测量的是，看到名字与词语配对之后，个人评定发生了什么变化。词语的意思、对配对的有意识了解，以及对任务目的的猜测，都可能影响结果。变化很小或完全没有变化都是可能的。",
            "teachingNote": "反复配对可能影响人们对一个原本不熟悉的名字的评定。本轮实验测量的是，看到名字与词语配对之后，个人评定发生了什么变化。词语的意思、对配对的有意识了解，以及对任务目的的猜测，都可能影响结果。变化很小或完全没有变化都是可能的。",
            "discussionQuestions": [
                "为什么每人在配对前后评定相同的六个名字？为什么与愉快词配对的名字因人而异？",
                "除了词语的评价转移到名字上，还有什么可能使与愉快词配对的名字评定提高？例如察觉了配对的规律，或者猜到了任务的目的。",
                "词语检查和归类问题有什么用？为什么归类回答错误或缺失，并不说明配对是在无意识中起作用的？"
            ]
        },
        "schema_scene_memory": {
            "studentAction": "给教师看的任务卡片写的是：“看一个房间，之后检查自己对其中物品的记忆。”学生只看到中性的介绍：“认真看这个房间，之后有几个简短的任务。”首先是大小检查：两件中性的物品（一个苹果和一把钥匙）按图片的比例出现，学生确认能看清楚。然后两张办公室图片中的一张显示 30 秒，接着判断十个数字是偶数还是奇数（每个 3 秒），最后出现 16 个物品名称，逐个回答“看到了”或“没看到”（F / J 键或两个按钮，每个最多 6 秒）。",
            "principle": "看一个房间，然后完成几个简短的任务。",
            "projectorOutput": "主要结果是个人差值的全班平均数：对未出现的办公室常见物品的错误再认，减去对未出现的不寻常物品的错误再认，以百分点计，附 95% t 置信区间（每人权重相等，只计入对这两类未出现的物品各至少有 3 个回答的人）。0–100% 的固定坐标轴上有两个条形，显示这些人的两个错误再认率（条形下方标出 n）。第二张图在大屏幕上位于主图下方，显示全部四种情况（两类物品各自的击中和错误再认），计入每种情况至少有 3 个回答的人，n 单独标出。主图旁边是各种情况的全班合计（看到了、没看到、未回答、作废）。控制台中可以展开查看两套材料各自的四种情况；公布后显示每件物品在图片中有和没有时判断为“看到了”的比例；还有已开始、已完成和有效的参与记录数，以及未计入结果的各种原因，另有“方法与计数”部分。公布后，大屏幕上可以显示两张图片和各套材料的答案。",
            "lectureHallFit": "预留 3 到 5 分钟，讨论另计。请在讲授图式和场景记忆之前使用：了解这一范式的学生可能会用不同的方式看这个房间，这是本演示的一个局限。学生看到的任务名称是“房间与物品”；办公室、图式和错误再认要到公布后的讲解中才会提到。本任务是依据 Brewer 和 Treyens（1981）的屏幕改编版，使用两张自绘的办公室图片（平面图画，材料版本 scm-zh-own-v1，背景相同，八个固定的物品位置）和设计方案中的 16 件物品；物品名称采用场次的材料语言。服务器平衡材料（A 或 B）和“看到了”在哪一侧，两者相互独立，都是每两人一组随机平衡；两套材料合起来，每件物品出现一次，缺少一次。图片大小有固定的几档（从 800 × 500 到 320 × 200 CSS px），在开始前的大小检查之后一次选定；屏幕很小的手机可能需要横屏。在 30 秒显示期间，如果页面切到后台、其他窗口切到前面，窗口、缩放比例或屏幕方向改变，或者图片移出屏幕，本次实验就会结束（计数，但不纳入分析）；在测试项目中出现这类情况，该项目作废。在共用设备（机房电脑）上，同一浏览器用户配置中的后续参与算作重复。办公室常见物品和不寻常物品在意义和显著性上也有差别，仅用一个办公室场景，只能在一定程度上分离出纯粹的图式影响。",
            "resultHint": "先比较错误再认。一件熟悉的办公室物品可能显得很合理，尽管所显示的图片中并没有它。物品的选择和显著性也可能影响结果。",
            "teachingNote": "先比较错误再认。一件熟悉的办公室物品可能显得很合理，尽管所显示的图片中并没有它。物品的选择和显著性也可能影响结果。",
            "discussionQuestions": [
                "为什么要把未出现的办公室常见物品与未出现的不寻常物品作比较，而不是只统计未出现的物品有多少次被判断为“看到了”？",
                "办公室常见物品和不寻常物品在意义和显著性上也有差别：除了办公室图式，这会怎样影响错误再认？",
                "为什么每件物品在一张图片中出现，在另一张中没有？如果所有人看的是同一张图片，会有什么不同？"
            ]
        },
        "endowment_hypothetical": {
            "studentAction": "学生阅读一件物品的固定描述：一本全新的 A5 笔记本，图由应用自己绘制。然后设想自己处于随机分配的两种角色之一：卖方得到了这本笔记本作为礼物，现在有人想买（愿意让出它的最低价格，WTA）；买方面对的是别人的笔记本（愿意用自己的钱支付的最高价格，WTP）。先回答一个关于自己角色的问题（有两次机会），然后给出一个 0 到 1000 欧元的价格，或选择其他回答（高于 1000 欧元，不想给出金额；卖方还可选“给多少钱都不让出”，买方还可选“我不会买它”，后者按 0 欧元计算），最后说明当时是否清楚这个情境只是设想的。没有人真的买入、卖出或得到任何东西。",
            "principle": "在设想的情境中判断一件物品的价格。",
            "projectorOutput": "公布后显示：差值（WTA 中位数 − WTP 中位数），以欧元计，标明是假想的，数值旁注明“在给出价格且不超过 1000 欧元的人之间比较”，不附置信区间；每个给出的价格显示为一个点，附每种角色的中位数横线和 n（卖方 WTA，买方 WTP）；旁边以同等篇幅列出每种角色的回答类型（已分配、开始但未完成、角色问题未通过、给出的价格（包括按 0 欧元计算的“不会买”）、高于 1000 欧元、给多少钱都不让出、未给出金额、未纳入；控制台中还有角色问题通过的人数、关于是否清楚情境只是设想的回答，以及材料语言）；另有一行说明，写明物品和“假想”二字。如果某种角色没有人给出价格，差值的位置显示无数据的提示，另一种角色的价格仍然可见；某种角色只有一到四个价格时，显示人数较少的提示。投影模式中的“显示物品”按钮显示笔记本及其描述，以及两种角色的说明文字。控制台中的“方法与计数”部分列出各语言的参与记录数，同一场次混有多种语言时会给出提醒。",
            "lectureHallFit": "预留 3 到 5 分钟。请强调不会发生真实的交易。之后比较买方和卖方的判断，包括拒绝回答和没有给出金额的情况。讨论结果时，应说“假想的角色效应”；真正把物品作为礼物送出的实验是另一种模式。学生看到的任务名称是“一件物品及其价格”，可用笔记本电脑和竖屏手机（做一次约需一到两分钟）。首次开始时，服务器分配卖方或买方角色，每两人一组随机平衡（两种角色最多相差一人），并在该设备的本次实验中保持不变；说明页只提到任务可能有不同的版本。两种角色判断的是同一本笔记本：描述相同，图由应用自己绘制（没有照片、品牌或价格）。角色问题（选项固定，卖方在前）恰好可以重答一次，重答时会再次显示本人角色的说明文字；如果第二次回答仍与角色不符，本次实验就此结束，不记录价格，并按角色计数。价格栏接受 0 到 1000 欧元，最多两位小数（逗号或点均可；没有滑块、默认值或示例金额）；其他回答有“高于 1000 欧元”“不想给出金额”，以及按角色提供的“给多少钱都不让出”（卖方）或“我不会买它”（买方，按 0 欧元计算）。全班数值是给出的 WTA 价格的中位数减去给出的 WTP 价格的中位数，以欧元计，只在两种角色都有价格时显示；0 欧元是有效回答，中位数相等时差值为 0 欧元，缺少一种角色时绝不显示为 0。高于 1000 欧元、“给多少钱都不让出”和拒绝给出金额的回答按角色计数，绝不用数字代替；不计算 WTA/WTP 比值，也没有个人差值，因为每人只回答一种角色。关于是否清楚情境只是设想的回答只作描述，不排除任何人。公布后不再收集数据；同一设备在同一轮场次中之后再做，单独计数（以首次参与为准）。材料采用场次的材料语言（德语或英语，逐行记录，并在表格中计数；如果每台设备使用自己的语言，混合语言的场次会合并分析，控制台会给出提醒）。依据 Kahneman、Knetsch 和 Thaler（1990），该研究使用的是真实的物品赠予和可能具有约束力的交换；在这个浏览器版本中，角色只是设想的，因此角色、交易视角、策略性定价和对所有权的假想描述共同起作用，也不单独测量喜爱程度（单纯拥有，mere ownership）。真实物品模式（“真实物品：保留还是交换”，真正送出笔记本和笔）是计划以后推出的另一个任务，不属于本任务。文字、图画和规则是 Classperiment 自己的教学改编，尚未经过预实验。",
            "resultHint": "在这个任务中，每人为同一本笔记本设想两种角色中的一种：拥有它并把它卖掉，或者买下它。研究中常常发现，同一件物品，让人买入和让拥有者让出时，估价会有所不同。这里的两种角色都只是设想的，所以，给出的卖价较高，首先只说明假想的价格判断有差异。你的单个回答显示不出效应：只有比较随机分成的两组，并连同没有给出价格的回答一起看，才能说明问题。",
            "teachingNote": "研究中常常发现，同一件物品，让人买入和让拥有者让出时，估价会有所不同。这里的角色只是设想的，所以，给出的卖价较高，首先只说明假想的价格判断有差异。实际拥有、所处的视角、策略性定价，以及是否愿意给出价格，用这种方法无法完全分开。经典研究还包括真实的所有权分配和真实的决定。",
            "discussionQuestions": [
                "在这个浏览器版本中，给出的卖价较高，为什么还不能说明实际拥有产生了效应？",
                "高于 1000 欧元的回答、“给多少钱都不让出”和拒绝给出金额的回答，会怎样改变中位数的比较？",
                "除了拥有物品，还有哪些原因可能使卖方给出的价格高于买方？",
                "如果真的把笔记本作为礼物送出，这样的实验还能说明什么？"
            ]
        },
        "cancellation_task": {
            "studentAction": "学生在两个搜索区域中找出所有缺口朝上的圆圈并逐个点击。每个区域有 6 × 10 个自制圆圈（288 × 480 CSS px，背景 #EEEEEE；其中 20 个缺口朝上，20 个缺口朝下，20 个封闭）。点击后，圆圈上会出现一条细斜线，标记一直保留；再点一次算作重复点选，不会取消标记。先是一个 3 × 4 的练习区域（最多 30 秒），之后显示全部目标和自己的标记；然后是两个不显示对错的区域，各自到点击“完成”或满 60 秒为止，中间建议休息 5 秒。有两项设置可以改变材料：“区域版式”设为 1 时，同样的 60 个圆圈排成 10 × 6 的横向区域（480 × 288 CSS px；手机需要横屏）；“刺激材料”设为 1 时，目标改为封闭的圆圈，其余圆圈缺口朝左或朝右（基于客体的变式，依据 Oxford Cognitive Screen 中的 Broken Hearts 测验）。",
            "principle": "在相似的圆圈中找出每个目标圆圈并做标记。",
            "projectorOutput": "公布后显示：个人找到目标的比例（每个区域 20 个目标中的百分比，两个区域权重相同）的全班平均数及其 95% 置信区间，只包括两个区域都正常结束的参与者（点击“完成”或满 60 秒，没有技术中断；一个目标也没找到同样有效）；左半部分和右半部分遗漏的目标数（两个区域的平均数），并显示每人的一对数值；卡片列出左右差值（左侧遗漏减去右侧遗漏）、每个区域误划的圆圈数和重复点选数；旁边是各区域先搜索的一侧（左侧、右侧、无法确定）的全班合计。控制台上还有：以圆点表示的个人找到目标的比例，附“找到全部目标”参考线；左 − 右的配对差值；同一批参与者在区域 1 和区域 2 中找到目标的比例；只有一个区域正常结束的参与者，单独标出 n；以及“方法与计数”部分（各区域如何结束、点击“完成”的区域的用时中位数、点在圆圈之外的次数、重复点选、两个区域先搜索同一侧的情况、练习、操作方式、布局、界面语言、各种区域版式和刺激材料的参与记录数；目标为封闭圆圈时，还有对缺口朝左和朝右的圆圈的误划数）。公布后，点击大屏幕上的“位置图与搜索路径”按钮，或展开控制台上的同名部分（仅在合并视图中），会打开一个面板。面板中有汇总的位置图，按本场次的区域版式绘制（6 × 10；“区域版式”设为 1 时为 10 × 6）：每个网格位置显示找到的目标占该位置实际出现的目标的比例，并标出 n；没有出现过目标的位置留空。至少有 3 人的区域正常结束后，还可以查看这些参与者的搜索路径，以 A、B…匿名列出（最多 60 条；不含化名、设备或时间）。选定字母之前不显示任何路径；选定后，该参与者的两个区域会显示带编号的选择路径，可以逐步播放。只有一人时是单个观察值，不给出区间；两到九人时显示人数较少的提示；如果无人遗漏目标，会有一句话说明本任务的天花板效应。绝不按速度排名。",
            "lectureHallFit": "连同说明预计需要 2 到 4 分钟（许多学生在 30 到 45 秒后就点击“完成”；每个区域最多 60 秒），另加讨论时间。学生需要鼠标、触控板、触控笔或触摸屏；笔记本电脑和大多数竖屏的手机都可以使用。整个区域和“完成”按钮必须同时可见：页面顶栏以下需要 288 × 530 CSS px，因此竖屏手机的浏览器窗口高度应约为 660 CSS px，目前大多数手机在显示浏览器工具栏时也能达到；窗口宽而矮时，“完成”按钮显示在区域旁边。窗口太小时会显示“整个搜索区域必须完整可见。请放大窗口或旋转设备。”，旁边有“跳过任务”。因此请提醒手机屏幕较小或笔记本电脑页面放大过的学生，在开始前缩小页面或换一台设备。“区域版式”设为 1 时，区域是横向的（10 × 6，连同下方的“完成”按钮共 480 × 338 CSS px）：笔记本电脑放得下，手机需要横屏（竖屏时，任务会提示旋转设备）。“刺激材料”设为 1 时，目标是封闭的圆圈，其余圆圈缺口朝左或朝右（每个区域每种 20 个，左右两半各 10 个），结果摘要会分别统计对缺口朝左和朝右的圆圈的误划。学生看到的任务名称是“划掉圆圈”。圆圈为自制，类似 Landolt 环，不是临床测验表：半径 10 px，线宽 2 px，黑色，背景 #EEEEEE；目标上方正中有 60° 的缺口，其余圆圈在下方有同样的缺口，或者完全封闭。每个区域三种圆圈各 20 个；每行的左右两半各有一个目标，每一半的每列有 3 或 4 个目标（其中一列为 4 个）。两个区域为每位学生分别独立生成（生成器 ct-gen-1），绝不相同。每个格子中央有 44 × 44 的点击范围，在其中每次新的点击都会标记该格，标记不能取消；点击已标记的格子算作重复点选（刚点过同一格为“立即”，中间点过其他格为“稍后”）；点在格子之间算作点在圆圈之外；拖动不会标记第二个格子。任务不显示目标总数，不显示已找到的数量，也不会因为全部找到而自动结束。页面切到后台，或窗口、缩放比例、屏幕方向发生变化时，该区域因技术原因中断并结束，不会补做；其他窗口出现在前面时只作记录。德语和英语界面的参与记录合并分析（圆圈不含文字）。选择路径只称为选择路径，绝不称为眼动路径。方法依据 Dalmaijer 等人（2015, CancellationTools）；没有采用临床测验表、常模、临界值或 CancellationTools 的路径指标，本任务也从不发布到排行中。",
            "resultHint": "划消任务可以呈现一个人怎样搜索许多目标。结果显示你在每个区域中找到了多少个目标、遗漏了哪些，以及按什么顺序点选圆圈（选择路径）。在许多班级中，几乎所有目标都能找到。路径记录的是点击，不是眼动，也不能说明任何临床方面的问题。",
            "teachingNote": "划消任务可以呈现人怎样搜索许多目标。重要的是找得是否完整，以及点选的顺序。全班都是健康人时，几乎所有目标都能找到；这时遗漏数差别很小，而搜索路径仍然直观。这些区域由应用自行生成，不是临床检查。",
            "discussionQuestions": [
                "从选择路径中能看出什么搜索策略？",
                "为什么这条路径不是眼动记录？",
                "为什么健康人几乎能找到所有目标？这时还有什么能显示出人与人之间的差异？"
            ]
        },
        "emotional_stroop": {
            "studentAction": "浅色底板上出现一个词，字体颜色是四种之一（蓝色、绿色、橙色、紫色）。学生按 F、G、H 或 J 键，或点击对应的按钮，尽可能又快又准；词的意思与回答无关。先看颜色图例并确认能分清颜色，然后做 12 个练习试次，显示“####”，并给出反馈（正确数不到 9 个时可再练习一次）；之后是四个区组，每个 24 个词，不显示对错。每个区组使用一组六个词，每个词以每种颜色各出现一次；前三个区组之后各休息 10 秒。两组为消极词或与威胁有关的词，两组为中性的家居和办公用品。",
            "principle": "快速判断词语的字体颜色。",
            "projectorOutput": "公布后按词语类别显示颜色反应：每人的消极词数值和中性词数值（各为两个区组中位数的平均数，只取 200 到 1,800 毫秒的正确反应）的全班平均数，附 95% t 置信区间，每人一条浅色线，只包括四个区组都可分析的参与者；主要结果是个人差值（消极减中性，ms）的平均数及其 t 置信区间。下方是两类词的错误率，取自所有完整的参与记录（单独标出 n）。如果区间包含 0，会有一句预设的说明：本轮未见明显的时间差异。控制台上还有：按呈现顺序排列的各区组中位数，每人一条线；按所分配的区组顺序列出的差值（在可展开的部分中，各标出 n）；卡片；附原因的计数行；以及“方法与计数”部分。",
            "lectureHallFit": "预计需要 4 到 6 分钟（反应较慢并再练习一次时约 7 分钟），另加引入时间；笔记本电脑和竖屏的手机都可以使用。学生看到的任务名称是“彩色的词”；词语类别和两类词的比较在公布前不显示。场次的材料语言决定使用哪些词：选择德语时使用设计方案中的 24 个德语单词（estroop-de-1），选择英语时使用结构相同的英语词库（estroop-en-1，尚待母语者检查）。选择“各设备自己的语言”时，德语页面显示德语单词，其他页面都显示英语单词；两者合并分析，“方法与计数”部分会列出每种语言的参与记录数，并在同一场次包含两种语言时给出警告。服务器从四种区组顺序中分配一种（E1–N1–N2–E2、N1–E1–E2–N2、E2–N2–N1–E1、N2–E2–E1–N1），每四人一组平衡，分配情况不显示；在四种顺序中，每组词在每个位置上各出现一次。一个试次包括：注视点 400 毫秒；词语，呈现到第一次反应或满 1,800 毫秒为止；空屏 500 毫秒（练习时显示“正确”“是另一种颜色”或“请再快一些”）。一个区组至少要有 24 个反应中的 18 个正确，并有 12 个技术上没有问题的正确反应时（200 到 1,800 毫秒）；四个区组都达到要求，才能得出个人数值。从注视点到反应之间，如果页面切到后台或其他窗口出现在前面，该试次因技术原因无效；任务暂停，之后从下一个预定试次继续（中断的练习试次会重新显示）。确认颜色之后，每个画面上都有“结束任务”；提前结束的参与记录和跳过颜色确认的情况单独计数。在同一场次中，正式部分的第一个词出现之后重新开始，算作重复参与，不计入任何图。开始前的内容提示会提到危险和丧失。24 个德语单词中有十个也出现在情绪词记忆任务（“记忆一份词表”）中，还有几个出现在趋近–回避、情感启动、评价性条件作用、DRM、语义启动、场景记忆和字号元记忆任务中（教学说明中有列表）；请不要在本任务之前紧接着做这些任务。本任务是依据 McKenna 和 Sharma（1995）自编的教学改编版；所用的词未经标准化评定（没有采用 BAWL-R 数值），因此比较的只是这几组词，不是临床测验。",
            "resultHint": "刚才的任务是对颜色作出反应。现在比较两类词，它们的意思与回答无关。对某一类词反应较慢，可能说明有额外的加工；词语本身的特点也有影响。",
            "teachingNote": "正值表示在本轮中，对消极词的颜色反应较慢。区组顺序、习惯化和具体选用的词都会影响这一比较。两类词是自编的教学材料，未经标准化评定：词频、唤醒度和个人相关性都没有控制。因此，比较的是这些词，不是一般意义上的威胁；它既不是临床测验，也不是个人诊断。开始前的内容提示提到了第一组消极词中的两个词（危险、丧失）。其他任务也会出现部分相同的德语单词：情绪词记忆（“记忆一份词表”）包含十二个消极词中的六个（Gefahr、Angriff、Panik、Drohung、Verlust、Unfall）和四个中性词（Fenster、Teppich、Schublade、Kalender）；趋近–回避（“移动词语”）和情感启动包含 Unfall 和 Verlust；评价性条件作用包含 Ordner；DRM 包含 Fenster 和 Gardine；语义启动包含 Fenster、Teppich、Becher 和 Kalender；图式引导的场景记忆包含 Ordner、Kalender 和 Schlüssel；字号元记忆任务包含 Becher。如果学生不久前见过这些词，在这里会再次遇到，比较的结果可能因此改变，所以不要在本任务之前紧接着做上述任务。使用英语材料时，只有情绪词记忆和趋近–回避的英语词表可能与本任务有相同的词。",
            "discussionQuestions": [
                "词的意思与回答无关，为什么仍可能让判断字体颜色变慢？",
                "除了情绪内容，词语的哪些特点也可能让某一类词的反应变慢？例如长度、词频，或者在课堂上看到这个词有多让人意外。",
                "为什么两类词分在不同的区组中呈现？区组顺序和练习带来的熟练可能怎样改变两类词之间的差值？"
            ]
        },
        "emotional_attentional_blink": {
            "studentAction": "学生注视灰色区域的中央，那里依次出现 18 个大写的词，每个约 80 毫秒，标称速度为每 100 毫秒一个词。其中 16 个为黑色，两个为亮色（白色）：第一个（家居用品词）在第 5、6 或 7 个位置，第二个在其后第 3 或第 8 个位置。之后先选第一个亮色词，再选第二个，每题四个选项（数字键 1–4 或点击；“不知道”按 5 或点击第五个按钮），每题最多 3 秒，以第一次选择为准。先做 8 个中性词的练习试次，每次之后短暂显示两个亮色词和自己的选择；然后是 48 个试次，分为两个区组，每个 24 个，中间短暂休息。",
            "principle": "在快速出现的一串词语中认出两个突出显示的词。",
            "projectorOutput": "公布后显示：第一个词正确时第二个词的正确率（T2|T1），按第二个词是消极词还是中性词分开，并分为 Lag 3（标称 300 毫秒）和 Lag 8（800 毫秒）两种情况。两条线画在同一张图上，横轴为相同的两个 Lag（消极为实线和实心圆，中性为虚线和空心方块，图例中有说明），纵轴固定为 0–100%。每个点都是同一批可分析学生的个人正确率的全班平均数（四个条件中，每个条件至少有 8 个第一个词正确的有效试次），附 95% 置信区间（学生人数写在图的上方）；25% 处有一条带标注的灰色虚线（四个选项的随机水平），每位学生一条浅色线（只在控制台和大屏幕上显示，从不发布）。主要结果是预先计划的短 Lag 比较，即 Lag 3 时消极减中性的差值（百分点）及其 t 置信区间；旁边是 Lag 8 时的同一比较。主图下方（大屏幕上）是同一批学生第一个词的正确率，用于方法上的核查；控制台上还有不以第一个词正确为条件的第二个词正确率（两者画法相同）。图旁是各条件的全班合计，取自所有计入的参与记录，也包括不可分析的：第一个词正确的试次数，以及第二个词选择“不知道”和未回答的次数。只有一名可分析的学生时，是单个观察值；不到 10 人时，显示人数较少的提示；从两名学生起会提示：仅有总体上的情绪词优势，还不能说明注意瞬脱发生了变化；没有可分析的学生时，显示暂无数据的提示。控制台上还有：卡片，列出四个全班数值、Lag 8 的比较、两个比较之差、“不知道”和未回答的比例以及技术故障；以及“方法与计数”部分（按原因和条件列出的技术故障、计划的和实测的 Lag、帧率、每份词表的参与记录数）。",
            "lectureHallFit": "预计需要 4 到 6 分钟，另加讨论时间；如果选择很慢（每题都用满 3 秒），最多约 9 分钟。笔记本电脑和竖屏的手机都可以使用（窗口宽 336 px 即可）。请提醒学生把设备放稳，关闭其他窗口和省电模式：低于每秒 50 帧时，区组不会开始。请等到完成的参与记录数与开始的相等时再公布结果：一旦公布，数据收集就结束了。学生看到的任务名称是“两个突出显示的词”；开始前的内容提示会提到恐惧、冲突和疼痛，并可以选择跳过（在开始页面、正式部分之前和休息时）。场次的材料语言决定使用哪份词表：选择德语时使用设计方案中的材料“Emotion-T2 DE 1”（eab-de-1），选择英语时使用同类词表（eab-en-1，自编的草稿，未经标准化评定）。选择“各设备自己的语言”时，德语页面显示德语词表，其他页面都显示英语词表；两者合并分析，“方法与计数”部分会列出每份词表的参与记录数，并在同一场次混用两份词表时给出警告。材料为自编，未经标准化评定：第二个词有十二个消极词和十二个中性词，两两配对，字母数相同；第一个词为十二个家居用品名词；另有 24 个干扰词。情绪强度、词频、具体性和熟悉度没有匹配。消极词大多抽象，中性词则是具体的家居用品，与第一个词和干扰词属于同一类；因此，消极词的优势同时也是一个独特类别的优势。每位学生的试次为 2 类第二个词 × 2 种 Lag × 12 = 48 个，由带随机种子的生成器（eab-gen-1）产生：每个第二个词在每个区组出现一次，在第 2 区组中换用另一种 Lag；每个第一个词在每个条件下出现一次，它在第 5、6、7 个位置上每个条件各四次；正确选项在四个位置上每个条件各三次；第二个词的三个错误选项是同一类的其他词，绝不用它的近义词（例如 ANGST 和 FURCHT，或 FEAR 和 DREAD）。刺激起始间隔（SOA）和每个词的呈现时间都是整数帧（60 Hz 时为 6 帧和 5 帧：Lag 3 = 300 毫秒，Lag 8 = 800 毫秒；75 Hz 时 SOA 为 106.7 毫秒，Lag 3 = 320 毫秒）；每位学生的计划值见“方法与计数”部分和 CSV。词语播放期间，如果页面切到后台，窗口、缩放比例或屏幕方向发生变化，或出现不规则的帧，该试次因技术原因无效，不会补做。“两个突出显示的词”和“两个词和一个圆点”使用同样的 24 个情绪词和中性词（两种语言都是如此）；如果一门课两个任务都做，学生在第二个任务中看到的就是已经见过的词。依据：Anderson 和 Phelps（2001, Nature），关于注意有限时厌恶性目标词的优势；Bach 等人（2011, Neuropsychologia），关于德语单词序列以及在 T1 正确的条件下分析 T2；Bridges 等人（2020, PeerJ 8:e9414），关于浏览器计时的局限：帧数据说明的是浏览器的计划，不是屏幕上实际发出的光。图片版本，以及在中性目标之前呈现情绪干扰项的版本（情绪诱发盲视，emotion-induced blindness），是另外的实验，不属于本版本。",
            "resultHint": "两个目标紧接着出现时，第二个往往更难报告出来。有情绪意义的词在这里可能更容易被认出。首先只看第一个目标（T1）正确的试次中第二个目标（T2）的正确率，因此也给出 T1 的正确率。自编的词表和选择题的形式都会影响结果；如果使用图片，或使用情绪干扰项，就是另一个实验了。",
            "teachingNote": "两个目标紧接着出现时，第二个往往更难报告出来。有情绪意义的词在这里可能更容易被认出。首先只看第一个目标（T1）正确的试次中第二个目标（T2）的正确率，因此也给出 T1 的正确率。自编的词表和选择题的形式都会影响结果；如果使用图片，或使用情绪干扰项，就是另一个实验了。",
            "discussionQuestions": [
                "如果只在 T1 正确时分析 T2，为什么分母会改变？",
                "如果两种 Lag 下情绪词的优势一样大，能说明注意瞬脱效应发生了变化吗？",
                "除了情绪内容，自编词表的哪些特点（长度、词频、具体性、熟悉度）可能影响第二个词的正确率？"
            ]
        },
        "valence_contingency": {
            "studentAction": "屏幕上先出现一个无意义的字母串（TAFEKU、BONIVA、LUMASE 或 RIPODA；英语材料用 BOGINU 代替 BONIVA），随后在它下方出现一个愉快或不愉快的词（德语材料：Freude、Glück、Liebe / Ärger、Ekel、Hass；英语材料：Joy、Love、Happiness / Anger、Disgust、Hate）。学生尽快判断下方的词表示的事物令人愉快还是不愉快（F / J 键或屏幕下方的两个区域，最多 1.8 秒）。在每个区组中，每个字母串出现 12 次，其中 9 次后面是同一类词。先做 12 个练习试次，显示的是 XXXX；然后是 3 个区组，每个 48 个试次，前两个区组之后各有一次休息；最后是四个简短的问题，询问每个字母串后面更常出现哪一类词。",
            "principle": "把词语快速归入两个类别。",
            "projectorOutput": "公布后显示：主要结果“少见组合多用的时间”（ms），即个人数值的全班平均数（权重相同），附 95% t 置信区间。个人数值的算法是：对每个字母串，用少见组合中正确反应的反应时中位数减去常见组合的中位数（区组 2 和 3），再求四个差值的平均数。只包括每个字母串都至少有 12 个常见组合和 4 个少见组合有效反应时的参与者。旁边以圆点显示每个人的数值，附 0 参考线。图中显示这些参与者的“常见组合”和“少见组合”（每人四个中位数的平均数），每人一条浅色线。大屏幕上，下方用单独的坐标轴显示常见组合和少见组合的错误率，单独标出 n（每个字母串至少有 15 个常见组合和 5 个少见组合的及时反应），以及两者相差的百分点。只有一人时是单个观察值；两到九人时显示“人数较少，反应时差值可能波动较大”。控制台上还有：可展开的其他图（在两项指标上都有效的参与者的两项指标、未回答和不到 200 毫秒的反应、三个区组的变化过程，其中区组 1 为学习起始阶段）、卡片、附原因的计数行，以及“方法与计数”部分。",
            "lectureHallFit": "预计需要 4 到 6 分钟，另加引入、休息和讨论的时间；如果每次都用满时限，约为 8 分钟，另加上述时间（156 个试次，每个最多 2.85 秒；四个问题，每个最多 6.2 秒）。请等到“已完成”与“已开始”的数量相等时再公布结果。笔记本电脑和竖屏的手机都可以使用。学生看到的任务名称是“快速归类词语”；字母串所属的类别和所用的指标在公布前不显示。本任务依据 Schmidt 和 De Houwer（2012）以及 Gast、Richter 和 Ruszpel（2020）。前者在 2019 年的更正中，把觉察问题改为按字母串实际预示的效价编码（这里的每个回答都这样编码）；后者重现了反应时和错误率上的学习效应，但没有重现后续评定的变化。因此，本任务考察的是反应学习，不是态度。这个简短版本（144 个正式试次、四个自编字母串、六个自选的未经标准化评定的词）是自编的教学改编版。由哪两个字母串预示愉快的词，由服务器平衡（六种分法，每六人一组随机平衡）；在每种分法内，“愉快”在左还是在右也经过平衡（每两人一组随机平衡）。场次的材料语言决定使用哪些材料：选择德语时使用德语单词（valence-own-de-v1），选择英语时使用英语词库（valence-own-en-v1，尚待母语者检查）。选择“各设备自己的语言”时，德语页面显示德语单词，其他页面都显示英语词库；全班结果合并两者，“方法与计数”部分会列出每种语言的参与记录数。区组 1 是固定的学习起始阶段：主要结果只用区组 2 和 3，不能为某个班级另行改动。试次进行期间，如果页面切到后台、其他窗口出现在前面，或窗口大小或缩放比例发生变化，该试次因技术原因无效（不会补做；任务暂停，点击“继续”后接着进行）；字母串的实测呈现时间与规定的 250 毫秒相差超过 50 毫秒时也算无效，但任务不暂停。两种情况合计超过 7 个正式试次时，这份参与记录不计入全班比较。“跳过任务”随时可用。同一设备在同一场次中再次参与，算作重复参与。Freude、Ärger 和 Ekel 也出现在评价性条件作用任务（“名字与印象”）中，Freude、Glück、Liebe 和 Hass 也出现在趋近–回避任务中：在同一次课上做这些任务，学生就会事先接触到这些词。本任务的比较不同于“快速辨认颜色”（颜色词），也不同于评价性条件作用（配对之后的评定）：对常见组合反应更快，既不说明某个字母串变得更令人愉快，也不说明学习是在没有觉察的情况下发生的。",
            "resultHint": "如果一个字母串后面多半出现某一类词，对常见组合的反应就可能变快。这里测量的是在反应任务中对统计规律的利用。有意识的预期也可能起作用。反应时之差不能说明你是否更喜欢某个字母串，也不能说明你是否在无意识中学会了这种关系。",
            "teachingNote": "如果一个字母串后面多半出现某一类词，对常见组合的反应就可能变快。这里测量的是在反应任务中对统计规律的利用。有意识的预期也可能起作用。反应时之差不能说明是否更喜欢某个字母串，也不能说明是否在无意识中学会了这种关系。",
            "discussionQuestions": [
                "为什么让每个字母串与它自己比较（同一字母串之后，少见的词减去常见的词）？为什么四个差值的平均数能抵消愉快词与不愉快词之间的差异？",
                "为什么区组 1 不计入主要结果？为什么不能事后为某个班级改动这个学习起始阶段？",
                "错误率能补充什么信息？会不会有人对少见组合反应更慢但更准确，或者更快但错误更多？",
                "为什么对常见组合反应更快，并不说明字母串变得更令人愉快？为什么四个问题没有回答或回答错误，并不说明学习是在无意识中发生的？"
            ]
        },
        "classical_expectancy": {
            "studentAction": "方框中每次出现一个黑色图形，圆形或正立的三角形。学生在十一个按钮（0 到 100%）中选择，估计接下来出现星星的可能性有多大（每次估计 3 秒；没有预先选中的数值，以第一次选择为准）。随后，该试次预先安排好的结果在图形旁显示 0.7 秒：一颗金色的星星和“出现了星星”，或者“没有星星”。先做两个练习试次，图形为灰色正方形；再对圆形和三角形各作一次初始估计（不显示结果）；然后是连续的 48 个试次，约 4 分钟。结果按照开始前就准备好的序列出现，绝不取决于估计。",
            "principle": "从经验中形成的预期。",
            "projectorOutput": "公布后显示“星星出现的预期概率”：横轴为六个环节，每个 8 个试次，纵轴为 0–100%，共两条线，CS+（后面更常出现星星的图形）为实线和实心圆，CS− 为虚线和空心方块。每个点都是同一批参与者的平均数（权重相同；参与记录完整，且每个环节中每个图形至少有 3 次有效估计），附 95% t 置信区间，每人一条浅色线；背景分为“习得”（环节 1–4）和“星星不再出现”（环节 5–6）两段，图例中标出 n。主要结果是第 17 到 32 个试次中个人差值 CS+ − CS− 的平均数（百分点）及其 t 置信区间（参与记录完整，且这一段中每个图形至少有 6 次有效估计）；大屏幕上，曲线下方是“习得后期，试次 17–32”，单独标出 n。只有一人时是单个观察值；不到十人时显示“人数较少，变化过程可能波动较大”；曲线自己的 n 写在图例中。侧栏列出每个环节的有效估计数和缺失估计数；点击一个按钮可以查看图形的分配和星星出现的频率。控制台上还有：看到任何结果之前的初始估计（单独标出 n）；卡片，列出从第 17 到 32 个试次到第 41 到 48 个试次的下降幅度、缺失的估计和第一次选择的用时；CS+ 高于、等于或低于 CS− 的人数，只作中性计数；附原因的计数行；以及“方法与计数”部分。",
            "lectureHallFit": "预计需要 4 到 6 分钟，另加引入和讨论的时间；笔记本电脑和竖屏的手机都可以使用。学生看到的任务名称是“图形预示事件”；星星出现的频率、CS+ 和 CS− 这两个术语以及全班的图在公布前不显示。服务器为每台设备分配更常预示星星的图形（圆形或三角形），每两人一组随机平衡；同一参与者的分配始终不变。每个环节 8 个试次：在环节 1 到 4 中，CS+ 出现四次，其中三次后面有星星，CS− 出现四次，其中一次有星星（16 次中 12 次 = 75%，对比 16 次中 4 次 = 25%）；在环节 5 和 6 中，两个图形各出现四次，都没有星星。环节内的顺序随机，同一图形最多连续出现三次，跨环节也是如此。整个序列在开始前由一个随机种子生成；估计绝不会改变结果或它出现的时间。一个试次包括：注视点 300 毫秒；图形单独呈现 500 毫秒；图形连同问题和十一个按钮呈现 3 秒（以第一次选择为准，选中的数值保持标记；没有作出的估计记为缺失，绝不记为 0）；结果在图形旁呈现 700 毫秒；空屏 300 毫秒；总共正好 4.8 秒。第 32 个试次之后直接进入第 33 个，没有休息、提示或外观上的变化；进度只显示“试次 n / 48”。在这 48 个试次期间，如果页面切到后台、其他窗口出现在前面，或窗口大小或缩放比例发生变化，本次实验就会中断并结束（单独计数，不计入任何图）：请提醒学生让页面在前台保持约四分钟。重新加载页面后再次开始，或同一设备在同一场次中之后再次参与，都算作重复学习。不会因为估计没有变化、数值偏低或方向相反而排除任何人。CSV 包含图形的分配、随机种子、材料版本、各环节的数值，以及以编码文本保存的每个试次（解码方法见教师指南）。关于相倚关系和恰当的控制程序，依据 Rescorla（1967）；图形、星星和 48 个试次是自编的教学改编，没有常模。这里只测量参与者报告的对可见星星的预期：生理条件作用（例如测量心率，见 Sayão et al., 2021）、对星星的评价、对抑制的检验，以及星星与图形确实没有相倚关系的对照组，都属于另外的扩展。",
            "resultHint": "两个图形预示星星的频率不同。你的估计显示了预期怎样在这种经验中形成。后来，两个图形之后都不再出现星星。请留意预期是否随之改变。这里测量的是有意识的预测；身体反应或反射不属于本任务。",
            "teachingNote": "两个图形预示星星的频率不同：在习得阶段，CS+ 的 16 个试次中有 12 个出现星星（75%），CS− 的 16 个试次中有 4 个（25%）；在第 33 到 48 个试次中，两个图形之后都不再出现星星。这些估计显示了预期怎样在这种经验中形成，以及星星不再出现后预期是否随之改变。这里只测量了有意识的预测；身体反应或反射不属于本任务，预期下降也不是消退的独立证据。CS− 的预期往往一开始就低，因此下降幅度可能很小，甚至为负值。如果没有一组参与者看到的星星与图形无关，仅凭这两条曲线无法判断差异是否由相倚关系本身造成（Rescorla, 1967）。",
            "discussionQuestions": [
                "为什么被预示的事件应当与回答无关？",
                "如果增加一组，其中图形对星星没有预测作用，能说明什么问题？",
                "星星不再出现后，为什么对 CS− 的预期可能比对 CS+ 的预期变化更小？"
            ]
        },
        "operant_fixed_schedules": {
            "studentAction": "学生试用两台“机器”，分别用圆形和正方形标示，按空格键或点击屏幕上的按钮收集游戏分（开始前自行选择操作方式）。先在单独的菱形机器上练习 20 秒，每按一次得一分；然后是四轮，每轮正好 75 秒的有效时间，开始前有 3 秒倒计时，前三轮之后各有一次不限时的休息。一台机器每按 8 次给一分；另一台从本轮开始或上次得分算起，至少过了 6 秒之后的第一次按键给一分。每轮进行期间，屏幕显示当前的机器、“轮次 n / 4”和本轮得分；不显示规则和剩余时间。",
            "principle": "自己的行为带来的结果。",
            "projectorOutput": "公布后显示“各规则的按键频率”：固定比率和固定间隔下个人按键频率（每种规则两轮各 75 秒内每分钟的按键次数）的全班平均数，附 95% t 置信区间，每人一条浅色线，只包括四轮都完整的参与者；主要结果是个人差值 FR − FI 的平均数及其 t 置信区间。下方是各规则下一轮中每 15 秒的按键次数（每人该规则两轮的平均数）。侧栏列出四种分配组合（规则顺序 × 圆形对应的规则）的人数；只有一人时是单个观察值，两到九人时显示人数较少的提示。点击大屏幕上的一个按钮，可以显示两条规则和教学说明。控制台上还有：以圆点表示的个人差值；每种规则的第一次和第二次体验；卡片，列出每分钟的游戏分、每次按键的游戏分和得分后到下一次按键的时间；附原因的计数行；以及“方法与计数”部分。",
            "lectureHallFit": "预计需要 6 到 7 分钟，另加休息、引入和讨论的时间；笔记本电脑和竖屏的手机都可以使用。学生看到的任务名称是“按键得分”；规则、按键频率和全班的图在公布前不显示。服务器为每台设备分配规则的顺序（FR–FI–FI–FR 或 FI–FR–FR–FI），并独立分配圆形对应的规则（固定比率或固定间隔；正方形对应另一种），两者都是每两人一组随机平衡，因此四种分配组合是平衡的；同一符号始终对应同一规则。FR 8：每轮从 0 开始累计有效按键，每按满 8 次得一分。FI 6 秒：从本轮开始或上次实际得分算起，达到或超过 6,000 毫秒之后的第一次按键得一分；更早的按键不得分，也不会重新计时；不按键就不得分，等待再久也不补分。每轮正好有 75 秒的有效时间（0 ≤ t < 75,000 毫秒，以按键事件自身的时间戳为准），3 秒倒计时不包括在内；休息时间不计。只有新的按键才算数：一直按住空格键、由此产生的自动重复、第二根手指以及触屏后附带的点击事件都不算按键，只作计数。如果页面切到后台、其他窗口出现在前面、设备暂停运行（计时器 1.5 秒没有响应），或窗口大小、缩放比例或屏幕方向发生变化，该轮因技术原因中断并结束，任务继续进行下一轮；含有中断轮次的参与记录、提前结束的参与记录和同一设备之后的参与记录都单独计数，不计入任何图。电脑上的窗口很容易失去焦点（弹出通知，或在另一台显示器上点击）：请提醒学生让页面保持在前台。按键频率取决于操作方式（空格键或点击），因此本任务不参加排行；两种操作方式混用时，控制台会给出警告。Stoddard、Sidman 和 Brady（1988）以人类参与者研究了固定比率和固定间隔程式，并描述了参与者自己总结的规则以及指导语的影响；这个使用游戏分的简短版本是自编的教学改编版，没有常模。分数是预先设定的行为结果，并未证明是强化物；每种规则只有 150 秒，也不一定会出现经典的固定间隔扇贝形曲线。",
            "resultHint": "在固定比率下，每按八次得一分。在固定间隔下，至少过了六秒之后的第一次按键才得分；等待期间按得再多，这个时刻也不会提前。请把自己的操作与实际得到的分数作比较。自己总结的规则和游戏分的价值都可能影响反应模式。",
            "teachingNote": "在固定比率下，每按八次得一分；在固定间隔下，至少过了六秒之后的第一次按键才得分，等待期间按得再多，这个时刻也不会提前。可以把操作与实际得到的分数作比较：在固定比率下，每按一次都离下一分更近；在固定间隔下，大多数按键得不到分。游戏分是预先设定的行为结果，是否真的强化了行为，要靠数据来回答。人会自己总结规则，游戏分价值很低，用键盘还是触屏也有差别，这些因素都可能主导反应模式（Stoddard, Sidman & Brady, 1988）。没有出现固定间隔的扇贝形曲线，或者差异很小，都是值得讨论的结果，并不是实验失败。",
            "discussionQuestions": [
                "为什么在一种规则下按得越多得分越快，在另一种规则下却不是？",
                "在各轮中，自己总结出了哪些规则？它们与实际规则相符吗？",
                "为什么同一种规则下，第一次和第二次体验的按键频率可能不同？",
                "要让分数成为真正的强化物，需要改变什么？"
            ]
        },
        "approach_avoidance_zoom": {
            "studentAction": "词语逐个出现在白色区域中一个看不见的正方形方框内，有积极词，也有消极词（方框在手机上为 260 × 260 px，窗口空间足够时最大为 480 × 480 px）。方框下方上下排列着两个动作按钮：用上面的按钮或 O 键、E 键把词语推远（词语在 400 毫秒内匀速缩小到原来的四分之一），用下面的按钮或 M 键、C 键把词语拉近（词语匀速放大，直到占满方框的宽度）。怎样操作由当前的规则决定：一个环节中积极词拉近、消极词推远，另一个环节相反。词语一直显示到学生作出反应为止，因此每次反应之后都会出现相应的动作。按钮的作用不变，改变的只是规则。每个环节有 64 个词，先用 8 个词练习，有反馈；两个环节之间可以自行休息，然后显示新规则，确认后才开始新规则的练习。",
            "principle": "按规则在屏幕上移动词语。",
            "projectorOutput": "主要结果是两种规则的个人差值（不匹配规则 − 匹配规则，即 I − C，单位 ms；C = 积极词拉近、消极词推远，I = 积极词推远、消极词拉近）的全班平均数及其 t 置信区间。只计入有效对比（完成全部 128 个正式试次，两次练习都通过，四种条件下各有至少 16 次可用反应），每人权重相同。图中显示同一批学生在四种条件下个人中位数的平均数（积极词：拉近、推远；消极词：拉近、推远），每个点下方标出 n。另外的图显示 C 和 I，每人一条浅色的线（只出现在控制台和大屏幕上，从不发布），以及各条件下首次反应的正确情况（在大屏幕上位于主图下方，这样，靠多犯错换来的速度也看得出来）；展开核对视图后，可以看到按起始顺序分列的差值和各自的 n。图旁列出全班在各条件下的合计（可用反应时、动作相反、超过 2000 ms、低于 200 ms、技术故障）。对比有效的学生只有一到四人时，显示人数较少的提示；一人也没有时，显示暂无数据的提示，绝不显示为零效应。控制台上还有：所有有效差值的散点和零线，各项计数和原因，以及“方法与计数”部分（各规则下因练习未通过而结束的次数、按原因分列的技术故障、各起始顺序的有效学生数、起始顺序的核对值、操作方式、各材料语言的参与记录、实测的呈现时间）。",
            "lectureHallFit": "请安排 4 到 6 分钟；重复练习或休息会延长用时。每个环节开始前，请让学生先读新规则。动作按钮的作用不变，改变的是词语的规则。讨论结果时请明确说明：按键加缩放只是以自编的屏幕形式代表身体的拉、推动作。提前公布结果会结束数据收集；没有做完的参与记录得不出四格对比，因此请等到“已完成”与“已开始”的人数相等时再公布。同一次实验中，请始终用键盘或始终用触屏（某次反应的操作方式若与上一次不同，则不计入）；带键盘的笔记本电脑和竖屏的手机都可以使用，高度很小的横屏窗口不行。学生看到的任务名称是“移动词语”；本任务改编自 Chen 和 Bargh（1999）的拉杆任务：这里由按键或点击触发固定的缩放，不测量手臂动作。起始顺序（先规则 A 还是先规则 B）由服务器平衡。两个按钮的作用对所有人都相同：上面的按钮或 O 键、E 键把词语推远，下面的按钮或 M 键、C 键把词语拉近。用时 200 到 2000 毫秒的反应计入结果；更慢的反应仍会触发动作，但单独计数。词语来自 Classperiment 自编的词表，没有经过标准化评定：一份是设计方案中的德语词表（aaz-de-own-v1），一份是同类的英语词表（aaz-en-own-v1，初稿，有待母语者检查）。所有设备使用哪份词表，由场次的材料语言决定；选择“各设备自己的语言”时，德语页面使用德语词表，其他页面都使用英语词表，两者合并分析，“方法与计数”部分中每种语言各占一行。许多词也出现在“给词语分类”（情感启动）中，有些还出现在“词语归类”（IAT）、“名字与印象”、“彩色的词”、“两个突出显示的词”、“快速归类词语”、“记忆一份词表”和“两个词和一个圆点”中：如果一门课使用其中几项任务，学生会遇到见过的词。德语词表中的个别练习词还出现在“记词语”和“是词还是非词？”（Sonne）以及“再认词语”（Musik）中。即使设备设置了减少动态效果，缩放也照常播放，因为它就是反应本身。依据 Chen 和 Bargh（1999, Personality and Social Psychology Bulletin, https://doi.org/10.1177/0146167299025002007）以及 Rinck 和 Becker（2007）；Kahveci 等人（2024, Behavior Research Methods, https://doi.org/10.3758/s13428-023-02109-1）说明了分析方法的选择如何改变趋近–回避任务（AAT）的结果，这是此处采用固定规则的理由，并不是对这种按键或触屏缩放版本的效度验证。",
            "resultHint": "趋近与回避任务研究评价和行动如何共同起作用。在这个屏幕版本中，按键或触屏会触发缩放。差值为正，表示积极词拉近、消极词推远合起来比相反的规则更快。结果可能受词义、对应关系、练习、顺序和设备的影响。这里的缩放反应不等于直接测量的手臂动作，也不能预测个人的日常行为。",
            "teachingNote": "趋近与回避任务研究评价和行动如何共同起作用。在这个屏幕版本中，按键或触屏会触发缩放。差值为正，表示积极词拉近、消极词推远合起来比相反的规则更快。结果可能受词义、对应关系、练习、顺序和设备的影响。这里的缩放反应不等于直接测量的手臂动作，也不能预测个人的日常行为。",
            "discussionQuestions": [
                "与相反的对应关系相比，积极词拉近、消极词推远时，反应时是否不同？",
                "为什么按键加缩放只是身体拉、推动作的一种屏幕版本？这一点可能使结果发生什么变化？",
                "两种规则的先后顺序、练习和输入设备可能怎样影响这个差值？",
                "既然反应取决于词语的意思，为什么这项任务仍然不能说明无意识的评价，也不能说明个人的趋近或回避倾向？"
            ]
        },
        "emotional_word_memory": {
            "studentAction": "供您参考的任务卡片：“学习不同的词语，看看之后记住的是哪几组词。”学生只会看到中性的说明“稍后屏幕上会逐个出现词语，请尽量记住。做完一个简短的任务后，输入你还记得的所有词语，顺序不限。”以及内容提示。先是练习：两个词，输入时间 10 秒。然后逐个呈现 36 个词（先有 1 秒注视点，每个词 1.2 秒，间隔空屏 0.3 秒）：12 个消极（威胁）词、12 个中性的工具词和 12 个互不关联的中性词，每三个词中各有一个。接着出现十个数字，每个 3 秒，判断是偶数还是奇数（F 键 / J 键或两个按钮）。最后有 90 秒时间逐个输入记住的词（用逗号、分号或换行分隔；已输入的词可以移除；点击“结束回忆”并确认后可提前结束）。",
            "principle": "记住逐个出现的词语，之后再输入出来。",
            "projectorOutput": "主要结果是个人差值（消极词 − 工具词）的全班平均数，单位为百分点，附 95% t 置信区间（每人权重相同，只计完整的参与记录）。固定的 0–100% 坐标轴上有三个条形，显示同一批参与者各组词的回忆比例（“回忆出的词（%）”，每个条形下方标出 n），每人另有一条浅色的线。主要结果旁边是两个描述性比较（消极词 − 混合词，工具词 − 混合词），n 相同，附各自的区间，都标明“描述性比较”；在大屏幕上，它们上下排列在主要对比旁边。图下有一行文字，列出词表以外的输入、重复输入和提前结束回忆的数量。公布后会出现讲解的那句话，在大屏幕上点击“显示词语分组”可以看到三组词，每组十二个（按场次的材料语言）。公布后，控制台还列出每个词以及全班回忆出它的比例，计数行（包括参与记录未计入结果的各种原因）和“方法与计数”部分（各材料语言的参与记录，场次混用两种语言时附提醒；提前结束、词表以外的输入、重复输入、奇偶判断任务、中断、实测的呈现时间）。",
            "lectureHallFit": "请安排 3 到 5 分钟，另加讨论时间；公布结果会结束数据收集，因此请等到“已完成”与“已开始”的人数相等时再公布。学生看到的任务名称是“记忆一份词表”；各组词的名称在公布后的讲解中才出现，任务卡片上关于词语分组的那句话只留在任务库里。本任务是依据 Talmi 和 Moscovitch（2004）的即时回忆简短版；原研究在 40 到 55 分钟后比较了情绪词、同类的中性词和互不关联的中性词。这里在 30 秒的数字任务之后就回忆，因此不能说明记忆的巩固。场次的材料语言为德语时，所有设备都使用设计方案中的自编词库（ewm-de-own-v1：12 + 12 + 12 个词，以及练习词 Schachtel 和 Wiese）；为英语时，使用同类的英语词库（ewm-en-own-v1，初稿，有待母语者检查）。两份词库都没有对词频、唤醒度和语义关联做过标准化评定，因此差异不能只归因于情绪性；而且一旦注意到工具词的主题，这些词就很容易猜到。服务器为三组词库分配一个共同的循环偏移量（0–11），每十二人一组平衡；每三个词内部各组的顺序则在每次参与时随机抽取（保存在标签页中），这样三组词都分散在整份词表里。计分时先统一格式，再要求完全一致（忽略大小写、首尾空格和标点，ä/ae、ö/oe、ü/ue 和 ß/ss 视为相同；不识别拼写错误，也不接受意思相近的词），因此拼错的长词不算正确。词表或数字呈现期间页面切到后台，这次参与就不计入全班的图（学生仍然完成回忆，并看到自己的结果）；回忆期间切到后台则只作记录；不会因为结果好坏而排除任何人。内容提示中提到了危险，而“Gefahr” / “Danger”就是消极词之一。词语重复：有些词也出现在其他记忆任务中（记词语：Zange、Mantel、Kerze；学习并评定词语：Hammer、Wolke、Fahrrad、Wiese；再认词语：Fenster、Geige；房间与物品：Geige、Kalender），还出现在“给词语分类”、“是词还是非词？”、“彩色的词”、“两个突出显示的词”、“两个词和一个圆点”和“移动词语”等词语任务中。使用本任务的前提是，学生没有在同一节课的其他记忆任务中学过这些词，因此请先做本任务，或另选一天。",
            "resultHint": "情绪性和内容上的关联可能同时起作用。因此，也要看两组中性词之间的比较。这个简短版本考察的是即时回忆。",
            "teachingNote": "情绪性和内容上的关联可能同时起作用。因此，也要看两组中性词之间的比较。这个简短版本考察的是即时回忆。",
            "discussionQuestions": [
                "为什么消极词不仅要和混合词比较，还要和工具词比较？两组中性词之间的比较说明什么？",
                "除了情绪性，这份自编词表还有哪些特点可能解释各组之间的差异，例如词频、词长，或者词语是否容易猜到？",
                "如果像原研究那样，不是在 30 秒后而是在 40 到 55 分钟后回忆，结果可能有什么变化？"
            ]
        },
        "emotional_dot_probe": {
            "studentAction": "学生注视浅色区域中央的小十字；左右两侧出现两个长度相同的词，呈现 500 毫秒（一个消极情绪词，一个中性词，按场次的材料语言取自德语或英语词库）；在词语消失的同一帧，其中一个词的位置上出现一个 8 px 的圆点。圆点在左侧时按 F 键或点击左侧区域，在右侧时按 J 键或点击右侧区域，尽可能又快又准（最多 1.5 秒，只计第一次反应）。先做 8 个练习试次，使用中性词对，有反馈；然后做 96 个试次，分两个区组，每个 48 个，没有反馈，中间有一次短暂休息，由学生自己决定何时继续。在开始页面可以跳过任务，休息时或在暂停页面上可以结束任务。",
            "principle": "两个词消失后出现圆点，快速判断它在哪一侧。",
            "projectorOutput": "图中有两个点，单位 ms：圆点出现在情绪词位置（一致）和出现在中性词位置（不一致）时，个人反应时的全班平均数。个人数值是左右两侧中位数的平均数；只计入每种组合都有至少 16 次有效正确反应的人；附 95% t 置信区间，每人一条浅色的线（只出现在控制台和大屏幕上，从不发布）。主要结果是个人差值 D（不一致 − 一致）的全班平均数及其 t 置信区间；“统计（配对分析）”卡片显示的是同一个对比。只有一人时，标明这是单独一轮中的一个数值；少于 10 人时，显示人数较少的提示；没有可分析的参与者时，显示暂无数据的提示。图旁（控制台上为图下）列出全班在一致和不一致试次中各类结果的合计（正确、左右选反、未回答、太早、技术故障）。公布后，大屏幕还会显示区组 1 与区组 2 的 D 值的对照，只包括两个区组都有数值的人（两轴刻度相同，都画出零线；满 10 人时为散点图，不足 10 人时为各对数值的初步表格；另列出符号相同和符号改变的人数；不给出相关系数，也不给出信度）。控制台上有：显示正确率、错误和超时比例、过早和有技术故障的试次以及各区组数值的卡片；两个区组基础反应时相互对照的方法视图；以及“方法与计数”部分，包括各项计数、帧率、实测的词语呈现时间和各材料语言的参与记录。",
            "lectureHallFit": "请安排 4 到 5 分钟，另加讨论时间（如果很多试次超时，最多约 6 分钟）；可用笔记本电脑，也可用竖屏的手机（窗口宽 336 px 即可）。学生看到的任务名称是“两个词和一个圆点”；开始前的内容提示说明，有些词语涉及恐惧、冲突和疼痛，可以跳过本任务；休息时和每个暂停页面上也可以结束任务。本任务用来演示方法，不是用来演示某种效应：它是 MacLeod、Mathews 和 Tata（1986）点探测类任务的教学改编版，使用词对，每个试次都要判断圆点的位置。Xu 等人（2025）考察了 36 个变式、9,600 名参与者，没有发现常用的差值分数具有足够的信度（刺激类别与这里不同，因此不能给出这份词库的固定数值）；更多批评见 Kappenman 等人（2014）。任何数值都不称为焦虑、威胁敏感性、无意识偏好或注意风格，任务中也没有临床问题。材料：德语词库 dot-probe-de-1（设计方案中的 12 对词）或英语词库 dot-probe-en-1，由场次的材料语言决定（选择“各设备自己的语言”时，取决于开始时页面的语言）；两者都是自编词表，没有经过标准化评定，每对词的字母数相同；一个场次中两种语言都有时，合并为一个全班结果，“方法与计数”部分中每种语言各占一行，并附提醒。“两个突出显示的词”和“两个词和一个圆点”使用相同的 24 个情绪词和中性词（两种语言都是如此）；如果一门课两项任务都做，学生在第二项中看到的是已经见过的词。有些德语单词也出现在其他词语任务中：ANGST、UNFALL、VERLUST 等消极词出现在“彩色的词”、“移动词语”、“记忆一份词表”和“给词语分类”中，个别词还出现在“词语归类”和“名字与印象”中；个别中性词（例如 ORDNER、BECHER、GABEL）也出现在其他词语任务和记忆任务中。注视点 400 毫秒，词对 500 毫秒，圆点显示到作出反应为止（最多 1.5 秒），每一段都按事先测得的帧时长中位数取整到整帧；从十字出现到作出反应之间，如果页面切到后台，窗口、缩放比例或屏幕方向改变，或者出现不规则的帧，该试次就算技术故障，而且不会补做。帧数据反映的是浏览器的安排，不是屏幕实际发出的光。公布结果会结束数据收集：请等到“已完成”与“已开始”的人数相等时再公布。",
            "resultHint": "点探测任务试图根据词对之后的反应时推断空间注意。两个反应时之差往往很小，而且可能波动很大。大量研究对这类偏向分数的信度提出了质疑。这里用这项任务来讨论这个测量问题；数值不能说明个人的焦虑程度。",
            "teachingNote": "点探测任务试图根据词对之后的反应时推断空间注意。两个反应时之差往往很小，而且可能波动很大。大量研究对这类偏向分数的信度提出了质疑。这里用这项任务来讨论这个测量问题；数值不能说明个人的焦虑程度。“两个突出显示的词”和“两个词和一个圆点”使用相同的 24 个情绪词和中性词（两种语言都是如此）；如果一门课两项任务都做，学生在第二项中看到的是已经见过的词。有些德语单词也出现在其他词语任务中：ANGST、UNFALL、VERLUST 等消极词出现在“彩色的词”、“移动词语”、“记忆一份词表”和“给词语分类”中，个别词还出现在“词语归类”和“名字与印象”中；个别中性词（例如 ORDNER、BECHER、GABEL）也出现在其他词语任务和记忆任务中。",
            "discussionQuestions": [
                "两个区组的数值有多接近？如果构成差值的两个反应时都略有波动，一个很小的差值会怎样？",
                "为什么两个区组的基础反应时比两个差值一致得多？",
                "即使全班平均数不等于 0，为什么单独一个 D 值也不能说明焦虑或注意风格？"
            ]
        },
        "emotional_face_search": {
            "studentAction": "屏幕上先出现要搜索的面孔符号，然后是一个 320 × 320 px 的浅色区域，4 张或 8 张示意面孔排列在一个看不见的圆周上。学生尽可能又快又准地判断其中有没有要搜索的面孔（“出现” / “未出现”，用 F 键和 J 键或两个反应按钮；哪个键表示“出现”，在全班范围内平衡）。先做 8 个练习试次，显示正确答案；然后做 64 个试次，分 4 个区组，每个 16 个（每个区组搜索一张面孔）；最后有两个选答题，分别评定两张搜索过的面孔给人的印象（从 1“非常不友善”到 5“非常友善”）。",
            "principle": "在其他面孔中找到指定的面孔。",
            "projectorOutput": "图的上方并列显示 4 张和 8 张面孔时的两个搜索差值（友善 − 愤怒），单位 ms，两者同等重要，都是个人差值的全班平均数，附 95% t 置信区间（正值表示在这一轮中，看似愤怒的符号找得更快）。图中只包括目标出现的试次：4 张和 8 张面孔时个人反应时中位数的全班平均数，看似友善的目标和看似愤怒的目标各一条线（圆形和正方形，图例标出 n），每名学生另有一条浅色的线（只出现在控制台和大屏幕上，从不发布）。图旁列出全班漏报、虚报和超时的合计，按搜索的面孔和项目数分列，包括所有计入的参与记录。两个差值和图来自同一批学生（目标出现的四种情况下，各有至少 5 次正确且有效的反应）。可分析的学生只有一人时，标明是单个观察值；少于 10 人时，显示人数较少的提示。另有两条说明：一条解释正负号的含义，另一条指出只用两种项目数既不能证明平行加工，也不能证明系列加工。控制台上有：全部八种情况的正确率（出现为实线，未出现为虚线），各有自己的 n；每个符号的印象评定分布，各有自己的回答数；目标未出现时的中位数，放在可展开的区域中，也有自己的 n；以及“方法与计数”部分。公布后，“三张面孔”面板放大显示三个符号和它们的暂用名称。",
            "lectureHallFit": "请安排 3 到 5 分钟，另加讨论时间（反应较慢时最多约 6 分钟）；可用笔记本电脑，也可用竖屏的手机（窗口宽 336 px 即可；在高度很小的横屏窗口中，反应按钮显示在搜索区域两侧）。请让学生把设备放平稳。学生看到的任务名称是“那张脸在吗？”，在看到结果之前不会读到任何表示情绪的词：每个区组开始前会显示面孔和“本区组请搜索这张面孔。”三个符号由应用自行绘制（不用照片、表情符号或图片库），作图参数如下，以符号中心为原点，单位为 CSS px：圆的半径为 20，线宽 2 px，在两种配色主题下都是 #EEEEEE 底色上的黑色；实心眼睛半径 1.8，位于 (−7, −4) 和 (7, −4)；鼻子从 (0, 0) 到 (0, 4)；“看似友善”：嘴是从 (−9, 6) 经 (0, 16) 到 (9, 6) 的二次曲线，眉毛从 (−11, −8) 到 (−3, −12)，以及从 (3, −12) 到 (11, −8)；“看似愤怒”：嘴为镜像，从 (−9, 12) 经 (0, 2) 到 (9, 12)，长度相同，眉毛从 (−11, −12) 到 (−3, −8)，以及从 (3, −8) 到 (11, −12)；中性：嘴是从 (−9, 9) 到 (9, 9) 的直线，眉毛水平，位于 y = −10，长度为 √80；所有不闭合的线条宽度相同，末端为平头（材料 efs-faces-1）。在固定的 320 × 320 区域中，面孔排列在一个看不见的圆周上，半径为 95（8 个位置，取整到整像素）；项目数为 8 时占满所有位置，为 4 时占偶数位或奇数位，两者次数相同；每张要搜索的面孔在每种项目数下，在每个位置各出现一次；干扰项始终是中性面孔。区组顺序（友善–愤怒–愤怒–友善或相反）以及“出现”对应的键（F/左或 J/右）由服务器平衡；位置和顺序由带种子值的随机数生成器产生（efs-gen-1）。每个试次：注视点 500 毫秒，完整的搜索画面显示到作出反应为止，最多 3,000 毫秒（反应时从显示完整画面的那一帧算起），空屏 300 毫秒。试次进行中页面切到后台，窗口、缩放比例或屏幕方向改变，或者画面没有完整绘制（在呈现前作 DOM 检查，并检查呈现的第一帧），该试次就因技术原因无效，不再补做。低于 150 毫秒的反应算作过早，单独计数。窗口失去焦点只作记录。示意面孔搜索依据 Öhman, Lundqvist & Esteves（2001, Journal of Personality and Social Psychology 80, 381–396, https://pubmed.ncbi.nlm.nih.gov/11300573/），原始范式依据 Hansen & Hansen（1988, https://pubmed.ncbi.nlm.nih.gov/3397866/），关于显著的物理特征依据 Calvo & Nummenmaa（2008, Journal of Experimental Psychology: General）。这些符号是 Classperiment 自编的教学材料，没有经过标准化评定：嘴的弧度和眉毛的方向都不同，因此搜索优势不是对情绪注意的单独测量，它的方向也取决于这里的画法；照片版需要另行取得使用授权，不属于本任务。浏览器的帧数据反映的是浏览器的安排，不是屏幕实际发出的光。",
            "resultHint": "形状显眼的面孔可能比其他面孔更快被找到。在这些图形中，嘴的弧度和眉毛的方向不同，因此搜索优势不能只归因于情绪。即使是真实的照片，牙齿、亮度等特征也可能影响搜索。差值的方向只是对这一版材料的观察结果。",
            "teachingNote": "形状显眼的面孔可能比其他面孔更快被找到。在这些图形中，嘴的弧度和眉毛的方向不同，因此搜索优势不能只归因于情绪。即使是真实的照片，牙齿、亮度等特征也可能影响搜索。差值的方向只是对这一版材料的观察结果。",
            "discussionQuestions": [
                "要把线条形状的解释和情绪表情的解释区分开，需要做些什么？",
                "凭自己的判断，每个符号给人什么印象？",
                "为什么要把目标出现和目标未出现的试次分开看？从 4 张面孔增加到 8 张时，反应时的增加说明什么，又不能说明什么？"
            ]
        },
        "four_deck_learning": {
            "studentAction": "学生在四副外观相同的中性牌（编号 1 到 4）中选择 100 次（F、G、H、J 键或点击），开始时有 2,000 分假想分数。每次抽牌都会得分，也可能同时扣分；每次选择后，先显示收益，再同时显示收益、额外损失（为 0 时也显示）、变化和新的得分。正式开始前，先从一副单独的练习牌中抽两次。四副牌背后有四种计分规则：两副每次得分较多，但长期来看会亏；两副每次得分较少，但长期来看会赚。",
            "principle": "从收益和损失中学习。",
            "projectorOutput": "公布后，显示每 20 次决定为一个区组时选择 C 类和 D 类牌的比例：0–100% 坐标轴上有五个点，每个点是同一批参与者个人比例的平均数，附 95% t 置信区间；图中还有一条 50% 线，每人一条浅色的连线；只计首次且完整的参与记录。主要结果是平均学习值（区组 5 − 区组 1），单位为百分点，附 t 置信区间。下方是 100 次选择中 A–D 各类牌所占的比例，25% 线表示四类牌选得一样多；还有全班按区组和类型的合计。另外不加评价地列出区组 5 高于、等于或低于本人区组 1 的人数；只有一人时为单个观察值，两到九人时显示人数较少的提示。在大屏幕上可以点击按钮显示四种计分规则。控制台上有卡片，分别显示净选择分数、最终得分、额外损失和换选另一副牌的次数；另有附原因的计数行，以及“方法与计数”部分。",
            "lectureHallFit": "请安排 8 到 12 分钟，另加介绍和讨论的时间；思考较久或中途休息的学生需要更长时间。可用笔记本电脑，也可用竖屏的手机。请等到“已完成”与“已开始”的人数相等时再公布：公布结果会结束数据收集。学生看到的任务名称是“四副牌”；牌的类型、期望值和损失频率在公布前一直不显示，因此请在做完之后再讲解计分规则，公布前也不要投影控制台（上面写有牌的类型）。服务器为每台设备分配 A–D 四类牌在四个位置上的 24 种排列之一，每 24 人一组随机平衡；每类牌的损失位置在每次参与时随机抽取一次，以该副牌自身的每十次抽牌为一个平衡周期，而且只有选中这副牌时，它的抽牌计数才增加。在同一标签页中重新加载，会从中断处继续；同一设备在同一场次中重新开始，算作重复参与（单独计数，不计入任何图）。用“结束任务”结束的参与记录连同已记录的决定一起计数，但不计入任何图。本任务是依据爱荷华赌博任务（Iowa Gambling Task; Bechara et al., 1994）自编的积分制教学改编版，采用简化的十次一组的结构；不提供商业版 IGT2（手册、常模、临床计分），任务也不作任何诊断。",
            "resultHint": "频繁的小损失和少见的大损失可能造成不同的偏好。因此，要看全部四副牌，也要看学习的过程。单次收益和最终总分可能碰巧偏高或偏低。",
            "teachingNote": "频繁的小损失和少见的大损失可能造成不同的偏好，因此要看全部四副牌，也要看学习的过程；单次收益和最终总分可能碰巧偏高或偏低。A 和 B 每次抽牌得分较多，但每十次抽牌亏 250 分；C 和 D 得分较少，但每十次抽牌赚 250 分。B 的大损失很少出现，所以这副牌往往在很长时间里仍有吸引力；C 的小损失很频繁，可能使人避开这副其实有利的牌。选择 C 和 D 的比例上升，是一个合理的教学假设，但不是必然结果：每个区组只有 20 次选择，个人曲线波动较大；全班曲线持平或下降，同样是一种结果。本任务是依据爱荷华赌博任务（Iowa Gambling Task; Bechara et al., 1994；收益结构依据 Worthy、Pang 和 Byrne，2013）自编的积分制教学改编版，采用简化的十次一组的计分规则；它不测量决策能力，也不能作为临床或诊断判断的依据。",
            "discussionQuestions": [
                "从区组 1 到区组 5，全班选择 C 和 D 的比例上升了吗？如果没有，可能是什么原因？",
                "有一副牌偶尔带来很大的损失，长期来看会亏分，为什么仍然可能有吸引力？",
                "C 和 D 长期来看得分一样多，但频繁的小损失和一次少见的中等损失，给人的感受可能有什么不同？",
                "为什么只看最终得分不能很好地反映学习？"
            ]
        },
        "discrimination_generalization": {
            "studentAction": "学生先用正方形轮廓试两次流程（一次之后出现星星，一次不出现）。学习阶段有 32 个试次，每次在浅色区域中出现两种黑色圆形轮廓之一（40 或 130 CSS px；四个环节，每个 8 个试次）。学生有正好 3 秒的时间，用从 0 到 100% 的十一个按钮评定出现星星的可能性有多大；随后结果呈现 700 毫秒，圆形仍然可见：其中一种尺寸之后总是出现星星和“出现了星星”，另一种之后总是“没有星星”。结果是事先安排好的，与回答无关。看完一段简短的文字后，还有 28 个问题，呈现全部七种尺寸（40 到 130 px，每级相差 15 px，每种四次），询问这个圆形之后出现星星的可能性有多大；圆形显示到作出第一次选择为止，最多 4 秒，不显示结果，也没有反馈。",
            "principle": "从事件中学习：某个图形之后会出现什么。",
            "projectorOutput": "公布后，显示泛化梯度，只包括达到学习标准（最后 8 个学习试次：两个学过的圆形之后各有至少 3 次评定，有星星的圆形之后平均不低于 70%，另一个之后平均不高于 30%）并且测试曲线完整（每种尺寸的 4 次评定中至少有 3 次）的参与者：在 0–100% 坐标轴上，显示七个距离上的平均预期，从 0（自己那个有星星的圆形）到 6（另一个学过的圆形），附 95% t 置信区间。两端学过的尺寸用空心正方形表示，图例中单列一项；每人一条浅色的线；另有一句话说明两种实际方向（0 → 6，有星星的是小圆时为 40 → 130 px，是大圆时为 130 → 40 px，分别标出 n）。主要结果是个人迁移对比值的平均数：较近的新尺寸（距离 1、2）减去较远的新尺寸（距离 4、5），单位为百分点，附 t 置信区间。下方单独显示未达到标准或无法确定是否学会的参与者的曲线，有自己的 n。旁边是“学习状况”表（已达到、未达到、无法确定，按完成的学习阶段、完整的测试曲线和提前结束的测试分列），以及在所有完成的学习阶段中达到标准的比例。只有一人时为单个观察值，两到九人时显示人数较少的提示。控制台上有卡片、附原因的计数行、“方法与计数”部分；在可展开的区域中，还有学会者按实际尺寸画出的曲线（按哪个圆形有星星分开）和每 8 个试次一段的学习过程。",
            "lectureHallFit": "请安排 4 到 6 分钟，另加介绍和讨论的时间（限时试次合计最多约 5 分钟）；可用笔记本电脑，也可用竖屏的手机。学生看到的任务名称是“相似的图形，相似的预期”；“辨别”和“泛化”、CS+ 和 CS− 这些名称以及真实的相倚关系在测试之后才出现，在课堂场次中则要到公布之后。星星跟在哪个学过的圆形之后（40 或 130 px），由服务器为每台设备分配，每两人一组随机平衡；同一直径的含义始终不变。整个序列在开始前由一个种子值生成：四个学习环节，每个 8 个试次，两种尺寸各四个（同一尺寸最多连续出现三次，跨环节也是如此）；四个测试环节，每个 7 个试次，每次都是七种尺寸的新顺序（环节交界处不出现同一尺寸，也没有连续四个尺寸依次增大或减小）。每个学习试次正好 4.8 秒（注视点 300 毫秒，只有圆形 500 毫秒，评定 3,000 毫秒，结果 700 毫秒，空屏 300 毫秒）；只计第一次选择，它会一直保持标记，之后的按键只计数；没有评定时，事先安排的结果也不会改变。每个测试问题：注视点 300 毫秒，只有圆形 500 毫秒，评定到作出第一次选择为止，最多 4 秒，空屏 300 毫秒；不显示结果，也不显示“没有星星”。缺少的评定按缺失处理，绝不算作 0%。学习或测试试次进行中，如果页面切到后台，有其他窗口在前台，或者窗口大小、缩放比例、双指缩放、屏幕方向或刺激区域发生变化，这次实验就按中断结束（在学习阶段中断，不计入任何图；在测试阶段中断，学习状况仍计入比例，但不计入任何曲线）；两个阶段之间缩放比例的改变，会在测试开始时检查出来；重新加载后重新开始，或同一设备在同一场次中之后再做一次，都算重复参与。固定的 3 秒时间窗使只用键盘操作更困难。CSS px 在手机上的实际尺寸更小，因此手机和笔记本电脑的结果可能不同。尺寸维度的控制依据 Lissek 等人（2008），该研究测量的是恐惧增强的惊跳反射；星星、预期评定和七个圆形是自编的无害教学改编版，没有常模，不能说明恐惧泛化或焦虑。这个版本不测量习惯化和敏感化（Rankin et al., 2009）。",
            "resultHint": "在学习阶段，两种圆形尺寸的区别在于之后是否出现星星。测试中加入了介于两者之间的尺寸。曲线显示预期如何迁移到相似的刺激上。相似性、有意识的规则和测试问题本身都可能起作用。新尺寸在测试中没有规定的事件概率。这一轮没有测量习惯化和敏感化。",
            "teachingNote": "在学习阶段，两种圆形尺寸的区别在于之后是否出现星星（16 次中有 16 次，对比 16 次中有 0 次）。测试中加入了五种介于两者之间的尺寸。曲线显示预期如何迁移到相似的刺激上：曲线随着与有星星的圆形的距离增大而下降，表示泛化；两种学过的尺寸之间差别明显，表示辨别。相似性、有意识的规则（“越大越可能”）和测试问题本身都可能起作用，因此阶梯形或直线也是一种结果；峰值出现在学过的尺寸旁边也有可能，并不是错误。新尺寸在测试中没有规定的事件概率，因此没有正确答案。主要对比只使用新尺寸（距离 1、2 减去距离 4、5），所以不是由学过的刺激造成的。这一轮没有测量习惯化和敏感化。",
            "discussionQuestions": [
                "为什么五种新的圆形尺寸没有正确或错误的回答？",
                "如果预期基于相似性，会得到什么样的曲线？如果基于“越大越可能出现星星”这样有意识的规则，又会怎样？",
                "为什么主要对比只使用距离 1、2 和 4、5 的新尺寸，而不包括两端学过的尺寸和中间的尺寸？"
            ]
        },
        "retrieval_induced_forgetting": {
            "studentAction": "学生先用两个天气词和两个示例问题熟悉流程。然后学习 24 个由类别和例子组成的词对（每个 3 秒），并在第一轮提问中根据类别和词的前两个字母输入其中六个词，每个词输入三次（每题最多 7 秒）。判断十个数字的奇偶之后，最后根据类别和首字母输入全部 24 个词（每题最多 8 秒）。",
            "principle": "学习由类别和例子组成的词对，先就其中一部分提问，之后根据类别和首字母输入例子。",
            "projectorOutput": "顶部：个人差值“对照词（Nrp−）减去已练习类别中未练习的词（Rp−）”的全班平均数，以百分点表示，附 95% t 置信区间；旁边是练习收益 Rp+ − Nrp+。图：在固定的 0–100% 坐标轴上有四个点（Rp−、Nrp−、Rp+、Nrp+），附置信区间和 n，用底色区分测试的第 1 部分和第 2 部分，对照词用空心方块表示。侧栏：用圆点表示个人差值，并用一句话说明正值、零和负值各有多少人。仅在控制台显示：计数行及其原因、每一轮的提取成功率、公布后的词语一览，以及包含各版本的“方法与计数”部分。公布后，“显示词语材料”面板会列出类别和词语。",
            "lectureHallFit": "连同说明需要 6 到 8 分钟，另加讨论（如果每题都用满时限，最长约 9½ 分钟）。等到“已完成”与“已开始”的人数相等时再公布结果，因为公布后数据收集即结束。笔记本电脑和手机均可使用，手机横屏、竖屏都行；词语用屏幕键盘输入。在讲授这一范式之前做本任务，并提醒学生不要做笔记。学生看到的任务名称是“类别与例子”，专业术语在讲解时才出现。就遗忘效应而言，全班平均数多半为正，但置信区间包含零；练习收益通常很明显。练习哪三个类别、每个类别练习哪两个词，由服务器分配，每四人一组平衡；在“方法与计数”部分可以看到各版本的分布是否均匀。词表为自编，选用各类别中联系较强、但不是最常见的例子，并与类别常模核对过（英语：Van Overschelde et al., 2004；德语：Schröder et al., 2012）；核对后替换了十个词。有三个德语类别（树木、身体部位、鱼类）尚未核对，因为没有可获取的常模包含它们。词表版本由场次的材料语言决定：德语为 rif-de-2，英语为 rif-en-2。如果在学习阶段或第一轮提问时页面切到后台，这一次就不计入全班比较；在最后一轮提问时，只有当时那一题无效。任务依据 Anderson、Bjork 和 Bjork（1994），原实验的词表长得多，中间间隔许多分钟；这里是 24 个词对，间隔 30 秒。效应的大小可参考 Murayama 等人（2014）。没有设置重新学习的控制条件，因此本任务不能说明效应正是由提取本身引起的。同样，练习收益也不是严格意义上的测试效应，后者需要与重新学习作比较，并且需要更长的间隔（Roediger & Karpicke, 2006）。",
            "resultHint": "回忆某个类别中的一些词，会使这些词记得更牢，但也可能使同一类别中未练习的词更难想起：之后回忆出这些词的比例，低于完全没有练习过的类别中可比的词。本轮能否看到这一点，取决于每人的少数几个词；单独一个班可能看不到这个效应。这个结果不能说明你在日常生活中的记忆力。",
            "teachingNote": "本任务显示了提取的两个方面：练习过的词记得更好，而同一类别中未练习的词往往比从未练习过的类别中的词记得更差（提取诱发遗忘；Anderson, Bjork & Bjork, 1994）。每种条件只有六个词，因此遗忘效应在单独一个班中并不确定：全班平均数通常为正，但在多数班级中置信区间包含零，这并不能推翻该效应。练习收益则通常很明显。请在课程讲到这一范式之前做本任务。",
            "discussionQuestions": [
                "为什么要把已练习类别中未练习的词与未练习类别中的词相比较，而不是直接与练习过的词比较？置信区间包含（或不包含）零，由此可以得出什么结论，不能得出什么结论？",
                "在最后一轮提问中，为什么先问未练习的词及其对照词？如果先问练习过的词，结果可能会有什么变化？",
                "如果已练习类别中未练习的词回忆得较少，这是主动抑制，还是竞争词变强的结果？再加一个什么条件可以区分这两种解释？"
            ]
        },
        "paired_associate_interference": {
            "studentAction": "先用两个词对练习，然后学习两份词表，每份 15 个词对（每个显示 4 秒，之后空屏 0.5 秒），词对取自场次材料语言对应的词库。有十个线索词在两份词表中都出现，但搭配的第二个词不同；另外五个只在第一份词表中，五个只在第二份词表中。之后学生根据 20 个线索词输入第二个词（每题最多 12 秒，可以选择“不知道”），先是关于第一份词表的 10 个问题，再是关于第二份的 10 个问题，最后回答是否注意到有重复出现的词。",
            "principle": "学习词对，之后根据给出的词输入与它搭配的第二个词。",
            "projectorOutput": "主要结果是倒摄干扰的全班平均数（第一份词表：仅在该词表中的线索词减去两份词表都有的线索词，以百分点表示，附 95% t 置信区间），旁边是前摄干扰（第二份词表）及其置信区间；两者不作大小比较。四个条形以 0–100% 显示同一批参与者在各条件下正确回忆第二个词的比例，每人一条浅色细线；旁边的表格统计各类回答的数量（正确、另一份词表的词、其他词、未回答）。图下方显示错误中答成另一份词表的词所占的比例，以及各方向的人数；不足 20 人时会提示置信区间较宽。公布后，点击“显示设计”按钮可以看到词表的结构示意图。",
            "lectureHallFit": "5 到 7 分钟，另加讨论（最长的情况，即每题都用满十二秒，会略超过 8 分钟）；等到“已完成”与“已开始”的人数相等时再公布结果，因为公布后数据收集即结束。最好有 30 人左右或更多：每个条件只有五个词对，人数较少时置信区间往往包含零。这是 A–B/A–C 范式（Barnes & Underwood, 1959; Postman & Underwood, 1973）的简短教学版，采用混合词表设计（Wahlheim & Jacoby, 2013）：无关联的词对只呈现一次，不要求学到某一标准；学后立即回忆；每个条件五个词对；不包含无时间压力下同时回忆两个答案的测试。材料为自编，没有常模（场次材料语言为德语时用 pai-de-1，为英语时用 pai-en-1，后者是初稿，有待母语者检查）；服务器分配四个版本，使每个词对都轮流充当每种角色。关于第一份词表的问题始终在前。没有参考范围。最好不要在同一节课中紧接着另一个词语学习任务使用，因为前摄干扰会随着一份份词表逐渐累积（Kliegl & Bäuml, 2021）。",
            "resultHint": "在两份词表中都出现、但搭配不同第二个词的线索词，往往比只在一份词表中出现的线索词答得差一些：第二份词表可能妨碍回忆第一份（倒摄干扰），第一份词表也可能妨碍回忆第二份（前摄干扰）。在简短的版本中，前摄干扰往往较小。有参考意义的只有全班平均数及其置信区间，而且人数较少时它也会波动。",
            "teachingNote": "在这个简短版本中，预期的主要效应是倒摄干扰；但每个条件只有五个词对，因此不足 30 人左右时，即使效应存在，全班的置信区间也往往包含零。立即回忆时，前摄干扰通常较小。如果学生注意到重复出现的线索词，并回想第一份词表，两种干扰都可能变小，甚至方向相反（Jacoby et al., 2015）。不要比较两个数值的大小：第二份词表的对照词是其中仅有的新线索词，因此比较显眼，而且两种效应是在不同时间测试的。答成另一份词表的词，说明两个答案都还能想起并且相互竞争；但 Melton 和 Irwin（1940）早已发现，这类侵入错误只能解释一部分遗忘。其余部分是丢失（去学习，unlearning）还是隐蔽的竞争，要到采用无时间压力下同时回忆两个答案的测试时才得到检验（Barnes & Underwood, 1959），而这个简短版本不包含这种测试。关于重复词的最后一个问题是在测试之后提出的，回答可能来自测试本身，不能用来衡量学习时注意到了什么。",
            "discussionQuestions": [
                "为什么要把两份词表中都有的线索词与只在一份词表中的线索词相比较，而不是直接比较第一份和第二份词表？",
                "答成另一份词表的词，说明遗忘的原因是什么：是记忆丢失了，还是两个答案在竞争？",
                "如果学习和回忆之间隔了一天，或者事先告知有些线索词会再次出现，结果可能会怎样变化？"
            ]
        },
        "psychological_refractory_period": {
            "studentAction": "每个试次中，左侧先出现一个图形（圆形或正方形），50、350、650 或 950 毫秒后右侧出现一个箭头（向左或向右），学生依次对两者作出反应：图形用 D 键或 F 键（左手），箭头用 J 键或 K 键（右手）；用手机时竖屏握持，用两个拇指点击四个按钮。先做 8 个有反馈的练习试次，然后是 80 个试次，分两个区组，中间休息一次。",
            "principle": "两个简单判断，一个紧接着另一个。",
            "projectorOutput": "用两条线显示四种间隔下对图形和对箭头的平均反应时，并附浅色的个人细线；PRP 效应（箭头：间隔 50 ms 减间隔 950 ms）及其 95% 置信区间，以及图形的同一差值；旁边是各间隔下按结果分类的试次。",
            "lectureHallFit": "需要 4 到 6 分钟，另加讨论（如果每次都用满反应时限，最长约 9 分钟，连同说明约 10 分钟）。可以使用带键盘的笔记本电脑（D、F、J、K 键），也可以使用手机，竖屏握持，用两个拇指操作；窗口有 336 × 352 CSS 像素就够，手机横屏时高度大多不够。学生看到的任务名称是“图形与箭头”；间隔和效应在公布之前不显示。请让使用笔记本电脑的学生按键，不要用鼠标：两次反应都用鼠标或触控笔的试次不计入，大部分反应都这样作出的参与记录也不计入。这是 Classperiment 依据 Pashler（1994）自行改编的 PRP 范式教学版，用两个视觉选择任务代替声音和图片（课堂上不需要声音，也没有耳机延迟的问题）：80 个正式试次，间隔为 50、350、650 和 950 毫秒（各 20 个），先判断图形，再判断箭头。只有两次反应都正确、顺序正确且至少相隔 100 毫秒的试次才计入反应时；每种间隔至少有 8 个这样的试次，才纳入分析。这一效应很大（在实验室研究中约为 200 毫秒或更多），只有几个人也能看到。没有参考范围：对于这一具体设计，尚无已发表的参考值。",
            "resultHint": "PRP 效应（PRP 即心理不应期）是你对箭头的反应时中位数之差，反应时从箭头出现时算起：箭头在图形之后 50 毫秒出现时的中位数，减去间隔 950 毫秒时的中位数。正值表示：箭头紧跟着图形出现时，你对它的反应更慢，尽管判断箭头并没有变难。按照中枢瓶颈模型，要等对图形的判断完成之后，才能开始判断箭头。图形排在前面，因此模型预期对图形的反应几乎一样快。单个数值会有波动，全班的数据能更可靠地显示这一规律。这个数值描述的是这一轮，不代表同时处理多项任务的能力。",
            "teachingNote": "本任务显示 PRP 效应，这是双任务中支持中枢瓶颈的核心发现：箭头紧跟着图形出现时，对箭头的判断要等到对图形的判断完成之后才能进行，因此对箭头的反应（从箭头出现时算起）会慢几百毫秒。从绝对时间看，箭头反应的早晚大致由图形判断何时完成决定，而对图形的反应几乎不变。这里两个刺激都是视觉刺激，而不是声音和图片，因此间隔很短时，对两个符号的知觉也可能有些相互竞争。瓶颈是固定的限制、一种策略，还是共享的容量，它究竟处在哪个环节，单独一个班的数据无法判定。如果在同一场次中还展示注意瞬脱，可以把两者作为时间上的瓶颈加以比较。",
            "discussionQuestions": [
                "箭头本身并没有更难，为什么紧跟着图形出现时，对它的反应会变慢？原因更多在于看，还是在于判断？怎样可以检验？",
                "如果间隔短时对箭头的反应明显变慢，而对图形的反应几乎没有变慢，这说明加工的顺序是怎样的？为什么仅凭这些数据还不能说明瓶颈在于看、判断还是按键？还需要改变什么？",
                "瓶颈是固定的限制，还是一种策略？如果是策略，经过大量练习之后应当出现什么变化？"
            ]
        },
        "habituation_sensitisation": {
            "studentAction": "先做 8 个练习试次，然后在 180 个试次中尽快判断屏幕中央的小箭头（呈现 200 毫秒）指向左还是右（按 F 键或 J 键，或点击左侧或右侧的区域）。在三分之一的试次中，箭头出现前 100 毫秒，边缘会出现一个与任务无关的图形：第 1 部分（96 个试次）始终是同一个图形；第 2 部分（36 个试次）另有六次在新的位置出现新图形；第 3 部分（48 个试次）又只出现熟悉的图形，但每六个试次之前，屏幕中央会短暂出现一个大的深色色块或一个小的灰色色块。最后询问是否以前就知道这个任务。",
            "principle": "尽可能又快又准地判断箭头的方向。",
            "projectorOutput": "公布后显示：重复图形造成的减慢从环节 1 到环节 4 平均下降了多少（ms，附 95% t 置信区间）；旁边是刺激变化差值（新图形减熟悉图形）和探索性的色块差值（大色块之后减小色块之后），各有自己的 n。主图显示减慢量（有图形时的反应时减去无图形时的反应时）：第 1 部分的四个环节、第 2 部分的熟悉图形和新图形、第 3 部分的小色块之后和大色块之后，附零线和浅色的个人细线；下方是第 1 部分有图形和无图形时的反应时；旁边是各部分按结果分类的试次。",
            "lectureHallFit": "5 到 7 分钟，另加介绍和讨论；可以使用笔记本电脑（F 键和 J 键）和竖屏的手机（两个区域）。这是自行改编的教学版，内容无害，考察突然出现的刺激引起的注意捕获如何习惯化（Turatto & Pascucci, 2016）；缩短为一个场次中的 180 个试次，时间参数和图形均为自定，没有生理测量、眼动追踪或声音。习惯化的判断标准（Rankin et al., 2009）通过刺激特异性（第 2 部分）和用于比较的色块（第 3 部分，探索性，无法区分去习惯化和敏感化）来检验；不测量自发恢复和长期习惯化。知道这个任务的人已经习惯化了：同一组学生只用一次，事先不要在大屏幕上演示；已经运行过本任务的设备会被标记并单独计数。重复哪个图形（四角的圆盘或两侧的十字）以及色块的顺序由服务器平衡分配。个人数值波动很大；约 15 人时，置信区间往往包含 0，约 25 人以上时更有可能看到下降。",
            "resultHint": "边缘的图形与任务无关。这里测量的是它们使你对箭头的反应慢了多少：有图形时的反应时减去无图形时的反应时。如果同一个图形反复出现，这种减慢逐渐变小，就叫做习惯化。下降的一部分也可能是因为图形预告了箭头何时出现。如果新图形在新位置出现时减慢又回来了，说明这种下降是针对特定刺激的，而不是一般的疲劳。第 3 部分考察的是：与小色块相比，大色块是否会使对熟悉图形的反应重新增强（去习惯化、敏感化）。个人数值只来自少量试次，有参考意义的是全班平均数。",
            "teachingNote": "测量的是一个与任务无关的图形使箭头反应减慢了多少，这个图形在箭头出现前 100 毫秒出现在边缘；这种减慢是朝向反应在行为上的表现。它在第 1 部分中的下降可能有两个原因：一是对图形的习惯化，二是时间预期带来的获益，因为图形预告了箭头何时出现。这种一般性的获益对第 2 部分的新图形也应当成立，因此，如果新图形造成的减慢更大，就不支持纯粹的时间解释，也不支持一般疲劳的解释。第 3 部分以探索的方式考察大色块是否会恢复对熟悉图形的反应（去习惯化）；双过程理论把这解释为敏感化。Marcus 等人（1988）在海兔身上证明了两者可以分开，本任务做不到这一点。数值接近 0 并不能推翻习惯化：无害的视觉事件只是一个较弱的诱因。在这样的间隔下，感觉适应本来也不太可能出现（每个位置大约每 18 秒才受到一次 100 毫秒的刺激）。同一组学生只做一次本任务，正式开始前不要通过 /try 在大屏幕上演示：对这类图形的习惯化会与情境相联系，并长期保存（Turatto, Bonetti & Pascucci, 2018）。已经运行过本任务的设备（包括在 /try 上运行过）会被标记并单独计数；在机房电脑或共用的平板上，这适用于同一浏览器用户配置中之后的每一次，因此请使用个人设备或新的浏览器用户配置。",
            "discussionQuestions": [
                "为什么总是比较同一环节中有图形和无图形的试次，而不是只比较开始时和结束时的反应时？",
                "第 2 部分排除了对第 1 部分下降的哪些解释？第 2 部分中减慢的恢复可能来自什么：新图形、新位置，还是两者都有？第 3 部分为什么需要小色块作比较？",
                "分心逐渐变小，是习惯化，还是学会了预期，包括对箭头出现时间的预期？Sokolov 的朝向反应模型对此怎么说？"
            ]
        },
        "risky_lotteries": {
            "studentAction": "学生先回答一个关于概率的问题（20%、50% 或 80%；答错后会得到纠正，可以再答一次；第二次答错或跳过，则实验结束，不进入决定）。然后做 14 次决定，每次在一个确定的金额和一个只在 100 种情况中的 50、75 或 90 种里出现（否则什么都没有）的金额之间选择：六次是收益，六次是同样金额的损失，顺序混合，另有两道检查题，其中一个选项明显更好。每个决定点击“保存决定”确认，也可以跳过；没有时间限制，没有反馈，也不涉及真钱。最后回答是否以前就知道人们在这类选择中通常怎样决定（是、否、不确定或跳过）。",
            "principle": "在一个确定的金额和一个取决于运气的金额之间选择。",
            "projectorOutput": "公布后，大屏幕显示的主要结果是个人差值的平均数：损失决定中选择彩票的比例减去收益决定中的比例，以百分点表示，附 t 置信区间；下面一行说明有多少人在损失决定中选择彩票的次数更多、相同或更少。再往下是收益和损失两种情况下的比例，每人一条线，并标出 50% 线；旁边是个人模式表（在收益和损失决定中，分别是更常选择确定金额、次数相同，还是更常选择彩票）。“讲解”面板显示各选项对及其期望值，并附有价值函数和确定性效应的示意图。控制台还显示呈镜像模式的人所占的比例、六对选项各自的结果、各概率下的比例、用圆点表示的个人差值，以及包含检查题和事先了解情况的“方法与计数”部分。不对个人作诊断。",
            "lectureHallFit": "需要 3 到 5 分钟，另加讨论；笔记本电脑和手机均可使用（建议竖屏）。学生看到的任务名称是“关于金钱的决定”；反射效应、风险规避、期望值和前景理论这些术语在公布之前不显示。所有金额都是假想的，不会真的付钱或扣钱。确定金额在左还是在右由服务器随机分配，每两人一组平衡；14 个决定的顺序由每台设备随机排列。答对概率问题、收益和损失的 6 个决定中各至少保存了 4 个，并且最多只有一道检查题没有选明显更好的选项，才计入结果。个人结果比较粗略（收益和损失各六个决定）；要看全班数值，即损失与收益之间的差值，最好有 20 人或更多；至于全班在损失决定中是否多数选择彩票，单独一个班的数据就不确定得多。本任务依据 Kahneman 和 Tversky（1979），采用自定的欧元金额，两个选项的期望值相等；一项在 19 个国家用假想金额进行的大型重复研究基本证实了 1979 年的结果，但有些效应较小（Ruggeri et al., 2020）。如果全班还要做“关于两个方案的决定”（框架效应），请先做那个任务，或安排在另一天。公布后数据收集即结束。德语和英语的参与记录合并分析。",
            "resultHint": "在十二个主要决定中，两个选项的期望值相同：确定金额正好等于彩票的金额乘以概率，损失则是收益的镜像。很多人面对这样的收益时倾向于选择确定金额，面对镜像的损失时倾向于选择彩票。前景理论（Kahneman & Tversky, 1979）用两个假设来解释：确定的结果比仅仅可能的结果分量更重；离起点越远，每多一欧元的分量就越轻，收益和损失都是如此。你的选择不能衡量你有多理性，也不能说明你在日常生活中是否愿意冒险；这些金额都是假想的。",
            "teachingNote": "每一对主要选项的期望值都相同，损失是收益的镜像。前景理论（Kahneman & Tversky, 1979）预期，在中等和较高的概率下，人们面对收益时规避风险，面对损失时寻求风险；解释是确定的结果被赋予过大的权重，而且价值函数在收益区为凹、在损失区为凸。仅有风险规避，与期望效用理论是相容的（凹的效用函数）；难以相容的是，同样的人面对同等大小的损失时却作出寻求风险的选择。这提示评价是相对于一个参照点进行的，而不只是不喜欢方差（Kahneman & Tversky, 1979）。主要结果检验的是损失与收益之间的差值，而不是在损失决定中是否多数人选择了彩票；模式表显示有多少人自己就呈现镜像模式，因为全班有差异并不要求每个人都如此。在一些使用真钱的研究中，这一差异较弱（Laury & Holt, 2008）；概率很小时，模式往往会反过来（Tversky & Kahneman, 1992）；而要考察损失厌恶，需要同时包含收益和损失的选项。这些本任务都不测量。与框架效应（Tversky & Kahneman, 1981；任务“关于两个方案的决定”）不同，这里不同的是结果本身，而不只是对结果的描述。",
            "discussionQuestions": [
                "在收益和损失决定中，全班选择彩票的比例各是多少？期望值相同，差异又该怎样解释？有差异就是不理性吗？",
                "有多少人自己就呈现镜像模式？为什么很多人并不呈现这种模式，全班仍然可能出现差异？",
                "如果用真钱、概率非常小（买彩票、买保险），或者选项同时包含收益和损失，模式还会一样吗？"
            ]
        },
        "mouselab_search": {
            "studentAction": "先用两家咖啡馆练习一次，然后在合租房的房间之间做四个假想的决定，两次是两个房间，两次是五个房间（顺序为 2–5–5–2 或 5–2–2–5；房间数量会变化这一点事先不说明）。每个房间的四项信息，即租金、到大学的路程（分钟）、面积和采光，都被遮住；点击一个格子即可查看，同一时间最多打开一个格子。想看多少信息都可以，然后选择一个房间并保存；没有时间限制，也没有反馈。表格的排列方式（每个房间占一行或一列）、特征的顺序和房间的位置因人而异。",
            "principle": "在几个房间之间选择，房间信息要逐项打开查看。",
            "projectorOutput": "公布后，大屏幕显示的主要结果是五个房间与两个房间的决定中打开格子的比例之差，以百分点表示，附 t 置信区间。图中按信息板大小显示打开格子的比例，坐标轴为 0–100%，每人一条浅色细线。下方第二幅图用依据 Payne 的搜索指数显示搜索方向，从 −1（按特征搜索）到 +1（按房间搜索），按信息板大小分列，并区分房间按行和按列两种排列；虚线表示同一批人以随机顺序打开同样格子时的数值。旁边的表格按搜索量统计决定的数量（打开了所有格子、看过每个房间、只看过部分房间、一个也没有打开）。另有几行文字列出各排列方式的人数和搜索指数的随机值。“全班搜索图”面板针对两块五个房间的信息板，显示全班打开过每个格子和选择每个房间的比例。控制台还显示打开次数、完整查看过的房间、重复打开的格子、最先打开的信息、每个决定的用时、搜索在各房间之间的离散程度，以及“方法与计数”部分。不对个人作诊断。",
            "lectureHallFit": "连同说明需要 3 到 5 分钟，另加讨论；可以使用笔记本电脑和竖屏的手机（手机横屏或屏幕很窄时，开始前会提示放大窗口或旋转设备）。让学生独立选择，按自己的速度进行。最好在课前创建场次，或在创建时关闭投影画面，因为场次页面会显示任务的真实名称和介绍（其中的设计部分措辞中性）；讲解任务和展示场次页面，都请等到公布之后。等到“已完成”与“已开始”的人数相等时再公布结果；公布后数据收集即结束。学生看到的任务名称是“挑选房间”；事先不会告知系统记录打开格子的次数、顺序和时长，也不会告知房间数量会变化；保存了哪些内容，会随个人结果一起说明。每台设备的排列方式（每个房间占一行或一列）和信息板大小的顺序由服务器分配，分组随机平衡；特征的顺序和房间的位置对每人随机打乱。任务依据 Payne（1976），材料为自编；与 Mouselab 的点击版一样，格子通过点击打开，而不是把鼠标移到上面，这样手机和笔记本电脑的操作方式相同。每种大小有两块固定的信息板：两个房间的信息板中，两个房间各有优劣，恰好相抵；五个房间的信息板中则有较差的房间；所得差异只适用于这套材料。搜索指数取决于信息板的形状（Böckenholt & Hynan, 1994）和排列方式，因此比较两种大小时，主要看打开格子的比例。触控板、鼠标和手指的速度不同，因此用时只作描述。在同一设备上重新开始算作重复参与。德语和英语的参与记录合并分析。",
            "resultHint": "房间较多时，人们往往只查看较小一部分信息：看过几项信息就排除一些房间，或者一找到看起来足够好的房间就停下来，而不是把每个房间都完整查看一遍。这里用打开格子的比例表示搜索了多少信息。按房间搜索还是按特征搜索，由搜索指数（Payne, 1976）表示：+1 表示每一步都在同一个房间内移动，−1 表示每一步都在同一个特征内移动。它还取决于信息板的形状，因此旁边列出了以随机顺序打开同样格子时的数值；此外也与房间按行还是按列排列有关。只有四个决定，因此你的数值比较粗略；这些数值描述的是你在这四个决定中的搜索过程，不能说明你做决定的水平。",
            "teachingNote": "比较可靠的发现是打开格子的比例：与两个房间相比，面对五个房间时打开的格子总数通常更多，但所占比例更小。这既可能是先排除一些房间，也可能是一找到看起来足够好的房间就停下来。自 Payne（1976）以来，各房间之间搜索不均匀一直被看作使用排除式规则的标志（补偿性规则对每个房间查看得一样多），因此控制台会显示搜索在各房间之间的离散程度和完整查看过的房间。搜索指数显示搜索的方向，但不能在形状不同的信息板之间直接比较：即使按随机顺序打开，两个房间时也会得到正值，五个房间时则会得到负值（Böckenholt & Hynan, 1994）；而且这个数值还取决于打开了哪些格子，因此图中显示的是打开同样格子时的随机值。习惯逐行阅读的人，在房间按行排列时倾向于按房间搜索，在房间按列排列时倾向于按特征搜索；每种排列只包括全班大约一半的人，人数较少时，两条线也可能因为偶然而位置相反。信息被遮住、需要点击才能查看，使获取信息的代价比日常生活中更高；这些数值描述的是有搜索代价时的搜索过程，而不是一个人的决策能力。",
            "discussionQuestions": [
                "与两个房间相比，面对五个房间时，全班查看的信息所占比例是否更小？如果是，这是偷懒，还是根据所需精力作出的合理调整？如果不是，可能是什么原因（例如“像考试一样”把所有格子都打开）？",
                "房间按行或按列排列：搜索指数在多大程度上反映了策略，又在多大程度上反映了阅读习惯和信息板的形状？怎样才能把两者分开？",
                "如果所有信息都直接显示在屏幕上，或者有时间限制（Payne, Bettman & Johnson, 1988），会有什么变化？眼动追踪能显示哪些 Mouselab 显示不了的东西？"
            ]
        },
        "counting_bounces": {
            "studentAction": "屏幕上出现一个灰色区域，四个白色图形和四个黑色图形沿曲折的路线移动，碰到边缘就反弹。学生在三轮中（每轮 15 秒）默数指定颜色的图形碰到边缘多少次，并输入次数；数哪种颜色由服务器随机分配，每两人一组平衡。第 3 轮中，一个黑色十字在没有预告的情况下从中部穿过；之后学生回答是否注意到了新的东西，并从四个图形中选出它的形状。第 4 轮只看不数，然后回答看到了什么；最后回答是否以前就知道这类任务。",
            "principle": "观看移动的图形并计数。",
            "projectorOutput": "公布后，大屏幕上的大号数字是“数黑色”和“数白色”两组之间“注意到十字”的比例之差，以百分点表示；下方用条形显示两组的比例，附 Wilson 置信区间，并用一句话说明方向。“数白色”组的比例对应无意视盲的经典条件，因为在这一组中，十字与被忽略的图形相似。旁边是各组的表格（已分配、已完成、计入比较、回答“是”、选择了十字、第 4 轮只看不数、事先了解）；下方几行分别说明差值的 95% 置信区间、包括事先了解者在内的所有人的同一差值，以及第 4 轮和事先了解的情况。“显示第 3 轮”面板会播放有十字的示例，需要时可以标出十字。控制台还显示两组合计的比例、第 3 轮后的回答模式，以及“方法与计数”部分，其中列出参与记录未计入比较的原因。不对个人作诊断。",
            "lectureHallFit": "需要 3 到 5 分钟，另加讨论；可以使用笔记本电脑和竖屏的手机，没有声音。窗口小于 340 × 460 CSS 像素时（宽 320 像素的手机、横着拿的手机），会提示放大窗口或旋转设备。在课程讲到注意或无意视盲之前做本任务，事先不要播放“大猩猩”视频；讲解之前，只向全班展示投影画面，不要展示控制台，因为控制台的标题会说出这个效应。先创建场次，等所有人都进入等候室后再开始，这样大家就能同时开始做；并请大家保持安静，因为旁边有人惊呼一声，就会让还没做到第 3 轮的人知道有十字。学生看到的任务名称是“数反弹次数”；十字、效应的名称和两个组在公布之前不显示。在“已完成”与“已开始”的人数相等时立即公布结果（公布后数据收集即结束），并在同一次课上讲解：说明第 3 轮发生了什么，并使用“显示第 3 轮”。如果不公布，学生就看不到讲解。画面依据 Most 等人（2001）；在那项研究中，数与十字同色图形的人大多注意到了十字，数另一种颜色的人大多没有注意到。全班一半的人数一种颜色，另一半数另一种颜色。出现以下任一情况，参与记录不计入比较：设备之前已显示过本任务（包括共用的设备）；十字出现后第 3 轮没有顺利进行；在答完第 3 轮的问题之前结束了任务；第 4 轮选择的不是十字；第 3 轮所数的次数偏差超过 50%；没有回答该轮之后的问题；本人表示以前就知道这类任务。另有一行显示所有人的差值。",
            "resultHint": "在第 3 轮中，一个黑色十字从区域中部穿过，持续 5 秒。忙于一件事时，没有看到一个清晰可见的意外物体，这叫做无意视盲。它有多常见，取决于注意放在哪里：数另一种颜色图形的人，通常比数与该物体同色图形的人更容易错过这样的东西。是否注意到十字，几乎不能说明你在日常生活中的注意力或你的能力。",
            "teachingNote": "在第 3 轮中，一个黑色十字从区域中部穿过，持续五秒。没有注意到它的，通常主要是数白色图形的人，因为注意到什么取决于注意定势，而十字与这些人有意忽略的图形相似（Most et al., 2001; Most et al., 2005）。因此，“数白色”组的比例对应无意视盲的经典条件，“数黑色”组用来对照检验，第 4 轮则说明，不需要计数时十字很容易看到。在第 4 轮选择的不是十字，或以前就知道这类任务的人不计入：了解这类演示的人会预料到有东西闯入，很可能更常注意到十字；不过在 Simons（2010）的研究中，了解这类演示并没有使人更容易注意到其他意外的变化。“注意到”指先回答“是”，再选择十字；回答“否”但选择了十字，可能是猜的。没有注意到的物体究竟是从未被知觉到，还是立刻就忘了，目前仍有争议（Wolfe, 1999; Ward & Scholl, 2015）。是否注意到十字，几乎不能说明一个人的能力（Kreitz et al., 2015）。讲解之前，只向全班展示投影画面，因为控制台的标题和结果会说出这个效应。",
            "discussionQuestions": [
                "十字从区域中部穿过，持续五秒。有多少人没有注意到？两组之间有差别吗？文献的预期是什么？如果全班结果与此不同，可能是什么原因？",
                "没有注意到十字的人，是根本没有知觉到，还是立刻就忘了？回答“否”的人选择十字的比例是否高于四分之一？换一个问题或换一种程序，可以怎样检验这一点？",
                "在日常生活或工作中，无意视盲在哪些场合可能造成后果（交通、边走路边看手机、医学影像中的异常）？了解这一现象，能避免它吗？"
            ]
        },
        "change_blindness": {
            "studentAction": "学生观看十二幅专为本任务绘制的日常场景。每幅场景都与另一个版本交替出现，那个版本里少了一个物体：六幅场景在两个版本之间有短暂的灰色画面（图片 300 ms，灰色画面 100 ms），另外六幅直接交替（每个版本 400 ms）。一看到变化就点击“找到了”或按空格键，然后在 4 × 3 的格子中选出变化所在的格子。每张图片只有一次机会，最多 30 秒，之后会显示变化在哪里。开始前先用 2 张图片练习。",
            "principle": "在图片中寻找变化。",
            "projectorOutput": "公布后显示：无空屏和有空屏时的搜索时间（个人中位数，全班平均数及 95% 置信区间），坐标轴固定为 0 到 30 秒，每人一条浅色细线；主要结果是有空屏减去无空屏的差值，以秒为单位，附 95% t 置信区间。下方是两种条件下主要物体和次要细节的搜索时间（描述性），旁边是按结果分类的图片数（找到、格子选错、未找到、技术故障）。点击“查看场景”，大屏幕上会显示全部十二幅场景，按主要物体和次要细节分组，标出变化，并附每幅场景的全班数值；每幅场景都可以播放有空屏和无空屏的版本。",
            "lectureHallFit": "预留 3 到 5 分钟，另加讨论时间（如果很多图片都用满时限，最多约 8 分钟）。适合笔记本电脑和竖屏的手机；图片在开始前按固定的几档尺寸调整一次（宽 320 到 640 CSS 像素），手机横屏时高度不够。请让大家安静地独立完成：每张图片之后都会显示答案，而且所有人看的是同样的十二幅场景。在所有人完成之前，请不要透露任何内容。学生看到的任务名称是“哪里变了？”；只有一半的图片会闪烁，而且要比较的正是这一点，这些在公布之前都不会说明。有灰色画面时，图片每秒约闪烁两次半，始终低于 WCAG 2.2 规定的每秒三次闪光的上限；开始前的提示说明可以跳过，点击“结束任务”后闪烁会立即停止。如果一台设备之前显示过这些场景，包括在 /try 页面上，就算重复参与：请不要事先开放任务让学生试做。本任务是依据 Rensink、O’Regan 和 Clark（1997）的闪烁范式自行改编的教学版本：用十二幅自绘图画代替照片，图片序列每个版本只出现一次而不是连续两次，增加了变化频率相同的无空屏对照条件，并用选格子代替口头报告；每幅场景对一半学生有空屏，对另一半无空屏。预计有空屏与无空屏的差异很大，通常约 8 到 10 名可分析的参与者就能清楚看到（这是预实验之前的规划假设）；主要物体与次要细节的比较匹配了变化在图中的位置，但只基于六幅加六幅自绘图画，属于描述性比较（综述见 Simons & Rensink, 2005）。没有参考范围：对于这一设计，目前不知道有已发表的参考值。",
            "resultHint": "每张图片里都有一个物体时有时无。没有空屏（两个版本之间短暂的灰色画面）时，变化的地方会闪一下，立刻把目光吸引过去，所以通常很快就能找到。有空屏时，整张图片都在闪烁，那一处的信号被淹没了，只能把物体一个一个地检查：往往过了很多秒都没有发现变化，而一旦发现，又觉得非常明显。这叫作变化盲视。它不是个人的失误，而是正常现象。对场景重要的物体发生变化，往往比次要细节的变化更快被找到；你自己的这项比较中，每类变化只基于三张图片，只能粗略参考。你的差值是有空屏时搜索时间的中位数减去无空屏时的中位数；没有找到或格子选错的图片按 30 秒计算。单个数值会有波动，它反映的是这一轮，不是一种能力。",
            "teachingNote": "闪烁范式（Rensink, O’Regan & Clark, 1997）让变化盲视变得直观：如果原图和改动后的版本之间隔着短暂的灰色画面，一处清晰可见的变化往往要交替很多次才能找到；没有这个间隔，同样的变化几乎立刻就会引起注意。通常的解释是：没有空屏时，变化位置上局部的运动和亮度信号会吸引注意；空屏则让这类信号到处出现，掩盖了变化处的信号，因此只有当注意恰好落在那个物体上时，变化才会被发现。如果同一场次中还有“变化觉察（工作记忆）”，可以把两个任务联系起来：两者显示的是同一种限制，因为经过短暂的中断，只有少数物体能保留下来。变化觉察用 2 到 6 个方块测量这一限制（数量越多，表现越差）；而在物体很多的场景中，注意就只能在多次交替中逐个检查物体。主要物体与次要细节的比较基于十二幅自绘图画，变化在图中的位置经过匹配，但图画未经标准化评定，因此只是描述性的。",
            "discussionQuestions": [
                "没有空屏时，变化通常一眼就能看到；有空屏时，往往要交替很多次才能发现，尽管变化完全相同。平时有一种信号会提醒我们注意变化，短暂的灰色画面对这种信号有什么影响？",
                "比较主要物体和次要细节的搜索时间。如果主要物体更快被找到，原因是它们对场景的意义、它们本身的醒目程度，还是这十二幅图画的特点？怎样才能把这些原因区分开？",
                "关于我们如何表征一个场景，从变化盲视中能得出什么结论？不能得出什么结论？"
            ]
        },
        "oddball": {
            "studentAction": "屏幕中央依次出现正方形或菱形，学生尽可能又快又准地判断是哪种图形（正方形按 F 键，菱形按 J 键，两手食指各放在一个键上；在手机上用两个拇指点击图片下方的两个区域）。先做 8 个有反馈的练习试次，然后是两个部分，每部分 84 个试次，中间休息一次；每个部分中有一种图形很少出现（80 个计入结果的试次中有 16 个），第 2 部分换成另一种。",
            "principle": "尽可能又快又准地区分两种图形。",
            "projectorOutput": "对常见图形和少见图形的反应时（个人中位数的全班平均数），分别按全部试次和仅按图形刚变化之后的试次计算，附浅色的个人连线；少见减去常见的差值及其 95% 置信区间；下方用一句话给出两种图形按错键的比例（在控制台中以图显示）。",
            "lectureHallFit": "预留约 5 分钟，另加讨论时间（如果每次都用满反应时限，最多约 9 分钟）。笔记本电脑用 F 键和 J 键（两手食指各放在一个键上，不用鼠标或触控板），手机竖屏，用两个拇指；336 × 370 CSS 像素的窗口就够了，手机横屏时高度大多不够。请在课前创建场次，或在创建时关闭投影画面，因为场次页面会显示任务的真实名称和介绍（其中的设计部分不会透露）；讲解任务和展示场次页面，都请等到公布之后。学生看到的任务名称是“正方形还是菱形？”；公布之前不会提到有一种图形很少出现，而且第 2 部分会换成另一种。本任务是自行改编的教学版 Oddball 任务（Sutton et al., 1965; Squires, Squires & Hillyard, 1975; Polich, 2007），采用二选一反应，不记录脑电：每个图形都要作出反应，因此少见图形和常见图形都有反应时（选择反应中的信息量效应和概率效应见 Hick, 1952; Hyman, 1953; Proctor & Schneider, 2018）。每个部分有 80 个计入结果的试次，其中 16 个是少见图形；纳入分析的条件是：两个部分中对少见图形都至少有 10 个有效反应，对常见图形都至少有 40 个，并且用鼠标、触控板或触控笔作出的反应不超过十分之一。没有参考范围：对于这一具体设计，目前不知道有已发表的参考值。",
            "resultHint": "每个部分中，两种图形里有一种很少出现，大约每五次出现一次，另一种则经常出现；第二部分正好反过来。你的差值是对少见图形的典型反应时（中位数）减去对常见图形的典型反应时，先分部分计算，再取两个部分的平均数；这样，每种图形都有一次作为少见图形，一次作为常见图形。正值表示：同一种图形，少见时你的反应更慢。一件事出现得多了，就会形成预期：常见图形识别得更快，对应的按键也更容易提前准备好；少见图形通常要多花时间，也比常见图形更容易按错键。差值也可能有一部分来自重复，因为常见图形经常接连出现；“图形刚变化之后”的数值去掉了这类重复，但试次较少。单个数值会有波动，全班的数据能更可靠地显示这一规律。这个数值反映的是这一轮，不是一种能力。",
            "teachingNote": "本任务呈现的是 Oddball 任务的行为结果；脑电活动（经典 Oddball 研究中的 P300）没有测量。同一种图形，在某个部分中少见时（80 个计入结果的试次中有 16 个），反应通常比它常见时更慢，也更容易按错键；第 2 部分换了少见的图形，所以差异不能用图形本身来解释。通常的解释是：出现得多了会形成预期，有利于识别常见图形并准备对应的按键；差异也可能有一部分来自重复，因为常见图形经常接连出现。虚线只显示图形刚变化之后的试次；其中紧跟在少见图形之后的常见图形，反应也可能变慢，因此这个数值是偏保守的估计，波动也更大。",
            "discussionQuestions": [
                "如果同一种图形少见时反应更慢，那么大脑怎么“知道”哪种图形常见？为什么这对常见图形有利，对少见图形却不利？",
                "常见图形经常接连出现，少见图形几乎不会。整个差异会不会都来自这种重复？“图形刚变化之后”那条线说明了什么？为什么它也不是完全干净的比较？",
                "行李安检、X 光片、控制室：日常生活中，还有哪些场合的重要事件很少出现？这个任务对这类工作有什么启示？"
            ]
        },
        "response_priming": {
            "studentAction": "屏幕中央先出现十字，接着极短暂地闪现一个由两个尖角组成的小箭头，随后或者什么都没有，或者出现线条图案；中央的上方或下方会出现一个同样形状的大箭头，有时与图案同时出现，有时在图案之后。学生尽可能快地判断大箭头的方向（F 键和 J 键，或屏幕上的两个区域，手机使用竖屏）。先做 12 个有反馈的练习试次，然后是两个区组共 168 个试次，只在出错时给出反馈，最后是 24 个判断小箭头方向的试次。",
            "principle": "尽可能又快又准地判断大箭头指向哪边。",
            "projectorOutput": "启动效应（小箭头方向相反时的反应时减去方向相同时的反应时）：分为无掩蔽和有掩蔽，有掩蔽时又分为大箭头与掩蔽刺激同时出现和在其之后出现，附 95% 置信区间、零线和浅色的个人连线；下方是辨认部分中正确判断小箭头的比例（随机水平为 50%）；旁边是各条件下按结果分类的试次数，并说明在当前人数下效应的方向是否还不能确定，以及掩蔽刺激对小箭头的遮盖效果如何。",
            "lectureHallFit": "预留 6 到 7 分钟，另加讨论时间（如果每次都用满反应时限，最多约 13 分钟）。适合带键盘的笔记本电脑（F 键和 J 键）和竖屏的手机；336 × 374 CSS 像素的窗口就够了。请让学生调亮屏幕，关闭省电模式，并让页面保持在前台：低于每秒 50 帧时，相应的部分不会开始。任务中会出现极短暂的小面积闪光。学生看到的任务名称是“箭头与图案”；公布之前不会提到启动、掩蔽刺激和两种间隔。本任务是自行改编的掩蔽箭头启动教学版本，时间进程依据 Atas 和 Cleeremans（2015），材料为自制，辨认部分依据 Vorberg 等人（2003）：中央的小箭头呈现两帧（60 Hz 时为 33.3 毫秒），随后 100 毫秒内为空白或线条图案，大箭头出现在中央的上方或下方，与图案同时出现或紧接在图案之后；共 168 个正式试次（无掩蔽 24 个，掩蔽刺激与目标同时 72 个，掩蔽刺激先于目标 72 个，各有一半方向相同）和 24 个辨认试次。只有 150 到 1,500 毫秒之间的正确反应计入反应时；要计算主要结果，每人在四种有掩蔽的条件组合中都必须有足够的有效试次。这些时间是浏览器安排的帧时间，不是实测的屏幕实际显示时间（Bridges et al., 2020）；掩蔽的强弱取决于屏幕。无掩蔽时的效应几乎总能看到。主要结果在实验室中为正值，但在浏览器中不一定能得到：根据自行所做的规划估算，15 人时大约每两个班级中有一个班级的区间不包含 0，30 人时大多数班级如此，而效应只有一半大时则很少如此；“掩蔽刺激先于目标”时的反转，单个班级往往不能可靠地显示出来。没有参考范围：对于这一具体设计，目前不知道有已发表的参考值。",
            "resultHint": "每次大箭头出现之前，屏幕中央都短暂闪过一个小箭头，这就是启动刺激。小箭头与大箭头方向相同（相容）时，大多数人比方向相反（不相容）时反应更快：小箭头已经让反应提前准备好了，这叫作反应启动。即使线条图案（掩蔽刺激）让小箭头很难看清，只要大箭头与图案同时出现，这种效应往往仍然存在；在全班的设备上是否成功，要看全班平均数。如果大箭头在图案之后才出现，差异可能反转：小箭头方向相同时，反应反而更慢（负相容效应）。这种反转的原因还有争议。辨认部分显示小箭头能看清到什么程度。你自己的数值只基于少量试次，全班平均数更能说明问题。",
            "teachingNote": "本任务展示反应启动：极短暂呈现的小箭头会让朝向它所指方向的反应提前准备好，因此对方向相同的大箭头反应更快。在实验室中，即使掩蔽刺激让小箭头很难看清，只要大箭头与掩蔽刺激同时出现，也能得到这一结果（Atas & Cleeremans, 2015）；在浏览器中，用全班自己的设备能否得到，并不确定，主要结果的区间可能包含 0。如果大箭头在图案之后才出现，许多研究中的效应会反转（负相容效应），有人解释为已准备好的反应受到抑制（Eimer & Schlaghecken, 1998），也有人解释为掩蔽刺激的特征所起的作用（Lleras & Enns, 2004）；这种反转很小，取决于掩蔽刺激、间隔和屏幕，这里的比较是探索性的。由于没有中性的小箭头，本任务只测量方向相同与方向相反之间的差异，不能把收益和代价分开。辨认部分显示小箭头能看清到什么程度；它们是否经过了无意识加工，每个条件只有 8 个辨认试次，单个班级无法说明（Schmidt & Vorberg, 2006）。",
            "discussionQuestions": [
                "一个几乎看不清的小箭头，为什么能改变对大箭头的反应？这对“看到”和“行动”的先后顺序说明了什么？",
                "大箭头在图案之后才出现时，效应（可能）反转了。这是因为已准备好的反应受到抑制，还是图案本身就像一个指向相反方向的箭头？怎样检验？",
                "要说小箭头经过了“无意识”加工，需要证明什么？全班平均几乎认不出它，这就够了吗？"
            ]
        },
        "prior_entry": {
            "studentAction": "每个试次中，屏幕上有两个方框；其中一个短暂地被标记，然后出现一个圆形和一个正方形，两者相隔 0 到 133 毫秒。学生在一个部分中判断哪个图形先出现（F 键或 J 键），在另一个部分中判断两者是否同时出现（F 键或 J 键）；在手机上点击两个区域。每个部分有 4 个有反馈的练习试次和 54 个无反馈的试次；先做哪个部分，在学生之间轮换。",
            "principle": "判断快速相继出现的事件孰先孰后、是否同时。",
            "projectorOutput": "“被标记的图形先出现”和“同时”两种回答的比例随起始时间差的变化，画成两条曲线；时序判断中偏向被标记图形的偏移量（ms）及其 95% 置信区间；下方是每人的两个偏移量（时序判断和同时性判断），附浅色的个人连线；旁边是按结果分类的试次数。",
            "lectureHallFit": "预留 5 到 6 分钟，另加讨论时间（如果每次都用满回答时限，最多约 9 分钟）。适合带键盘的笔记本电脑（F 键和 J 键）和竖屏的手机；336 × 370 CSS 像素的窗口就够了，手机横屏时因为有浏览器工具栏，高度大多不够。学生看到的任务名称是“先后还是同时？”；标记的作用和预期的效应在公布之前不会说明，但会事先告知标记是随机的。本任务是自行改编的优先进入效应（prior entry）范式教学版本（Titchener, 1908；视觉形式，使用外周线索，并且与 Shore, Spence & Klein, 2001 一样，回答的是图形而不是位置；时序判断与同时性判断的比较可参见 Schneider & Bavelier, 2003）：从 −133 到 +133 毫秒共九种起始时间差，以整帧为步长，每种判断 54 个试次，两个部分的顺序经过平衡。计算时不做曲线拟合（时序判断用 Spearman–Kärber 法，同时性判断取“同时”回答的中心）。按本任务自己的规划假设（偏移 20 毫秒，不是文献中的数值），约有 15 名可分析的参与者时，全班结果大多能在时序判断中显示出效应；实际效应也可能更小。同时性判断的数值是否更小，在不到约 40 人的班级中往往无法确定。没有参考范围：对于这一具体设计，目前不知道有已发表的参考值。",
            "resultHint": "每个试次中，图形出现之前，都有一个方框短暂地被标记。标记是随机的，不提示先后。你的数值表示你的判断向被标记的图形偏移了多少毫秒：正值表示，被标记的图形要稍晚一点出现，两个图形才会大约同样多次被选为先出现，或者平均来说才会被看作同时出现。按照优先进入效应，受到注意的事物会稍早被知觉到，而标记会短暂地把注意吸引到那个方框。但标记也可能只是让那个位置短暂地变得更敏感；在先后判断中，拿不准时倾向于选被标记的图形，也可能起作用，同时判断则不太受此影响。两种判断依据的是不同的决定，因此数值可能不同；不过对单个人来说，试次很少，差异大多出于偶然。这个数值反映的是这一轮，不是一种能力。",
            "teachingNote": "本任务研究优先进入效应：短暂被标记的方框中的图形往往更多地被选为先出现，要稍晚一点出现，两个图形才会同样多次被看作先出现；而标记并不能预测先后，两种判断看到的画面也相同。由于问的是图形而不是左右（与 Shore, Spence & Klein, 2001 相同），标记不会系统地使反应键偏向被标记的图形；但在时序判断中，仍可能存在拿不准时选被标记图形的倾向。同时性判断不太受此影响，但它有自己的判断标准，而且同时性窗口较宽时，数值会被拉向 0；因此，同时性判断的数值较小，并不能证明存在决策倾向。究竟是注意加快了知觉，是标记只在感觉层面短暂地易化了那个位置，还是只有判断发生了偏移，单个班级的数据无法判定。",
            "discussionQuestions": [
                "如果全班更常判断被标记的图形先出现：标记并不能预测哪个图形先出现，那么原因可能是什么？怎样检验这是来自看的过程，还是来自拿不准时选被标记图形的倾向？",
                "全班的两个估计值不同吗？展示的画面相同，它们为什么可能不同？为什么单个班级往往显示不出很小的差异？",
                "注意是加快了对受注意图形的加工，还是减慢了对另一个图形的加工？要区分这两种可能，需要什么？"
            ]
        },
        "wason_selection": {
            "studentAction": "学生完成两道卡片题，没有时间限制。先是字母规则，卡片为 E、K、4 和 7（“如果卡片的一面是元音字母，那么另一面是偶数”）；然后是形式同为“如果…那么…”的饮料规则（“如果一个人在喝啤酒，那么这个人必须年满 18 岁”；卡片为喝啤酒、喝可乐、25 岁、15 岁）。每次选出必须翻开的卡片并保存；题目可以跳过。最后回答以前是否见过这类题目。卡片的位置对每人随机排列。",
            "principle": "选择卡片来检验一条规则。",
            "projectorOutput": "公布后，大屏幕显示的主要结果是在字母规则中恰好选择 E 和 7 的人数比例，附 Wilson 置信区间。下方是两条规则中每张卡片被选择翻开的比例（条形图，标注 n），旁边是各种选择组合的表格。文字行给出每条规则的有效回答数，同一批人中两条都答对、只答对一条、都没答对的人数，以及有多少人表示以前见过这道题。“讲解”面板先显示两条规则及其卡片，第二步再显示答案和理由。控制台还显示饮料规则减去字母规则的差值（t 置信区间）、按是否见过此题划分的比例，以及“方法与计数”部分，其中列出跳过的回答和未计入的回答。不对个人作诊断。",
            "lectureHallFit": "预留 2 到 4 分钟，另加讨论时间；适合笔记本电脑和竖屏的手机。请在课程讲到推理之前进行，并请学生独立完成，不上网搜索，不交谈，停留在页面上，并保持屏幕常亮。如果做某道题时页面在后台的时间总计达到 5 秒，这个回答就不计入全班结果；在不支持屏幕常亮的浏览器中，自动锁屏也会造成这种情况；在第 1 题中离开了这么久的人，第 2 题也不计入。离开过页面的学生随后会看到平台通用的失去焦点提示。请等到“已完成”与“已开始”的人数相等时再公布结果；公布后数据收集即结束。学生看到的任务名称是“四张卡片，一条规则”；Wason 和选择任务这两个名称以及答案，在公布之前都不会显示。字母规则是选择任务中经典的元音规则（Wason, 1966; Wason & Johnson-Laird, 1972），这里使用教科书中常见的卡片 E、K、4 和 7；之后总是一条形式同为“如果…那么…”的饮料规则，依据 Griggs 和 Cox（1982），措辞为自拟。在文献中，抽象版本里只有少数人恰好选择 p 和非 q；换成饮酒年龄规则，大多数人都能选对。这里的 18 岁是一个聚会的规定，不一定与当地法律一致（在德国和奥地利，16 岁起就可以喝啤酒），因此优势可能小于原研究。已经见过这道题的学生会使比例明显改变；最后的问题显示这样的人有多少。德语和英语的参与记录合并计算。",
            "resultHint": "“如果 p，那么 q”这种规则，只有一面是 p、另一面是非 q 的卡片才会违反。因此在字母规则中，必须翻开元音字母（E）和奇数（7）这两张卡片；偶数（4）和辅音字母（K）不可能违反规则。很多人会选 E 和 4，或只选 E。饮料规则的形式同样是“如果…那么…”，需要翻开的是“喝啤酒”和“15 岁”，通常能选对的人要多得多。你的选择不能衡量你的推理能力。",
            "teachingNote": "字母规则只需要翻开 E 和 7，因为只有一面是元音字母、另一面是奇数的卡片才违反规则；人们常选的却是 E 和 4，或只选 E，也就是规则中提到的卡片。如果把规则理解为“当且仅当”，就必须检查全部四张卡片；而选择 E、4 和 7 被视为有部分领悟（Johnson-Laird & Wason, 1970）。这两种都是可以理解的解读，不是随意的回答。饮料规则的形式同样是“如果…那么…”，但它是一条义务规则，要找的是违反规则的人，而不是判断规则是否为真，因此一些作者认为它是另一种任务（Manktelow & Over, 1991）；此外，两题的差异中还包含提问方式的不同和固定的顺序。以前见过这道题及其答案的人很可能更常答对，最后的问题显示这样的人有多少；单个结果不能说明一个人的推理能力。",
            "discussionQuestions": [
                "为什么必须翻开 7，而不必翻开 4？为什么仍有那么多人选 4？",
                "两条规则的形式都是“如果…那么…”。饮料规则更容易，可以有哪些解释（熟悉程度、许可规则、寻找违反规则的人、提问方式不同、顺序固定）？关于人们必须怎么做的规则，到底还算不算同一个任务？",
                "如果有些人以前就见过这道题及其答案，结果会有什么变化？在 Cheng、Holyoak、Nisbett 和 Oliver（1986）的研究中，上完整门逻辑课几乎没有帮助，而见过这道题却很可能有帮助，这是为什么？"
            ]
        },
        "snarc": {
            "studentAction": "屏幕上逐个出现 160 个数字（1 到 9，不含 5），学生每次尽可能快地判断它是偶数还是奇数：在笔记本电脑上用 F 键（左）和 J 键（右），在手机上竖屏手持，用两个拇指点击两个区域。做完一半试次后，左右对应关系互换；每一半开始前有 8 个有反馈的练习试次。",
            "principle": "对数字作出快速判断。",
            "projectorOutput": "平均 SNARC 斜率（数字每增大 1，右减左差值的变化量）及其 95% 置信区间，以一排圆点表示的个人斜率，以及每个数字的平均右减左差值；旁边是两种左右对应关系下按结果分类的试次数。",
            "lectureHallFit": "预留 4 到 6 分钟，另加讨论时间（如果每次都用满反应时限，最多约 9 分钟，加上说明为 10 分钟）。适合带键盘的笔记本电脑（F 键和 J 键），以及竖屏手持、用两个拇指操作的手机；336 × 328 CSS 像素的窗口就够了，手机横屏时高度通常不够。学生看到的任务名称是“偶数还是奇数？”；公布之前不会说明要分析的是数字的大小。请让使用笔记本电脑的学生用按键而不是鼠标：主要用鼠标或触控笔作出反应的参与记录不计入。本任务是自行改编的教学版本，采用 Dehaene、Bossini 和 Giraux（1993）的奇偶判断范式和 Fias 等人（1996）的斜率分析：每个数字在左右两侧各 10 个试次，为适应课堂而缩短。效应很小；大约 30 人以上时，95% 置信区间才通常完全低于零（自己的规划模拟）。没有参考范围：对于这一具体设计，目前不知道有已发表的参考值。",
            "resultHint": "对每个数字，都比较了你用右侧反应和用左侧反应的反应时（右侧中位数减去左侧中位数）。斜率表示数字每增大 1，这个差值怎样变化。负值表示：数字越大，右侧相对于左侧就越快，也就是小数字相对来说在左侧反应较快，大数字相对来说在右侧反应较快，尽管数字的大小与任务无关。你总体上是左侧快还是右侧快，对斜率没有影响。这种规律叫作 SNARC 效应（Spatial-Numerical Association of Response Codes，空间–数字反应编码联合）。对它的解释有：一条从左到右的心理数字线，类别之间的对应（“小”对“左”，“大”对“右”），或数字在工作记忆中的顺序。这一规律有多明显、朝哪个方向，也与阅读和数数的习惯有关。一轮得到的单个数值很不确定，全班平均数更可靠。这个数值反映的是这一轮，不是计算能力。",
            "teachingNote": "本任务展示 SNARC 效应：虽然只需要判断奇偶，数字的大小仍会影响哪一侧反应更快。相对来说，小数字在左侧较快，大数字在右侧较快，用右减左差值随数字变化的负斜率来衡量（Dehaene, Bossini & Giraux, 1993；分析方法依据 Fias et al., 1996）。平均来看，效应是可靠的，但很小：个人斜率差别很大，不少人会偶然显示出相反的方向，不到约 20 人时，区间往往包含零。效应有多明显、朝哪个方向，与阅读和数数的习惯有关（Shaki, Fischer & Petrusic, 2009; Fischer, 2008），也会随情境而改变；背后究竟是心理数字线、“小–左”这样的类别对应，还是工作记忆中的顺序，单个班级的数据无法判定。",
            "discussionQuestions": [
                "判断奇偶时，数字的大小无关紧要。为什么它仍会影响哪一侧更快（在全班的数据中或在文献中）？哪些证据支持“心理数字线”，哪些支持其他解释？",
                "对于从右向左阅读的人，效应会一样吗？它取决于用哪只手，还是取决于哪一侧？怎样检验？",
                "个人斜率差别很大：即使一组人的平均数为负，也有很多人显示出相反的方向。那么，对于“SNARC 效应强的人算术更好”这类关于个人的说法，这意味着什么？"
            ]
        },
        "visual_foraging": {
            "studentAction": "黑色画面上有 60 个彩色图形，学生尽可能快地点击所有目标；目标点击后就会消失，点到其他图形则这个画面立即结束（会补一个新画面，每个部分最多两次）。任务有两个部分，顺序经过平衡：一个部分中，目标只靠颜色与其他图形区分（两种颜色的圆形，混在另外两种颜色的圆形中）；另一个部分中，目标由颜色和形状共同决定（例如蓝色正方形和黄色圆形，混在蓝色圆形和黄色正方形中）。每个部分有一个 20 个图形的练习画面，以及 4 个计入结果的画面，每个画面有 30 个目标（画面数可设置为 4 到 10）。",
            "principle": "在布满图形的画面中收集目标。",
            "projectorOutput": "公布后显示：两个部分中每个画面的平均游程数（连续点击同一种目标算一个游程），每人的一对数值以浅色细线相连，一条线标出随机顺序下的 16 个游程；主要结果是“颜色”减去“颜色加形状”的差值，附 95% t 置信区间。卡片显示两个部分中每个画面的用时和路径长度，以及因点错而结束的画面数；表格按结束方式统计画面数。",
            "lectureHallFit": "每个部分 4 个画面时，预留约 3 分钟（10 个画面时约 6 分钟），另加讨论时间。适合竖屏的手机、平板，以及使用鼠标或触控板的笔记本电脑；画面大小固定为 288 × 480 CSS 像素，必须完整显示。请让大家独立完成，在不点错图形的前提下尽可能快。学生看到的任务名称是“收集目标”；公布之前不会说明要分析的是点击的顺序。本任务是 Kristjánsson、Jóhannesson 和 Thornton（2014）的 iPad 觅食任务的教学改编版：每个画面 60 个图形，而不是 80 个；每个部分 4 个计入结果的画面，而不是 20 个；每个部分最多补两个画面；使用手机和鼠标，而不是同一台 iPad；配色改为色觉异常者也能分辨的蓝、黄、浅蓝、橙，而不是红、绿、蓝、黄。预期结果：目标只由颜色决定时，游程多而短，每个画面约 12 到 14 个，因此略少于随机顺序（16 个）；目标由颜色和形状共同决定时，大多是两个很长的游程，代价是路径更长，用时更多。原研究中的差异非常大，通常约 8 到 10 名可分析的参与者就能清楚看到（这是预实验之前的规划假设）。原研究的 16 人中，有 4 人在联合部分切换得同样频繁；每个班级都可能有几个这样的人。没有参考范围：原研究的数值基于 iPad 上每个画面 40 个目标。",
            "resultHint": "两个部分中，你都收集了两种目标。这里看的是点击的顺序：连续点击同一种目标，算一个游程。如果目标只靠颜色与其他图形区分，大多数人会在两种目标之间自由切换，哪个最近就点哪个；这样会有很多短的游程，通常略少于随机顺序（16 个）。如果目标由颜色和形状共同决定，大多数人会先收集完一种目标，再收集另一种：只有两个很长的游程，尽管在画面上要移动更远。通常的解释是：找到这样的目标需要注意，而同时在头脑中保持两个这样的搜索目标很难，所以人们会先专注于一种。动物寻找隐蔽的食物时，也有同样的规律。有些人在两个部分中切换得同样频繁，这是已知的个体差异，不是错误。你的数值反映的是这一轮，不是一种能力。",
            "teachingNote": "Kristjánsson、Jóhannesson 和 Thornton（2014）把动物觅食研究中的一个经典观察用到了人的注意上：食物容易看到时，捕食者会混着吃各种可得的食物；食物难以发现时，它们会连续很长时间只吃一种，暂时不理会另一种。动物研究文献用注意的局限来解释：对隐蔽猎物的搜索印象（search image），一次只能保持一种。在本任务中，两种目标或者靠颜色就会跳出来（特征部分），或者需要把颜色和形状结合起来（联合部分），这正是视觉搜索中的经典区分（Treisman & Gelade, 1980）。对于特征目标，游程数约为随机顺序的 80%；对于联合目标，大多数人先收集完一种再收集另一种（两个游程），在屏幕上移动得更远，用时也更长。少数人（原研究中为 16 人中的 4 人）在联合部分中也像在特征部分中一样自由切换；作者认为，这些人的容量可能足以同时保持两个联合模板。因此，游程数反映的是在注意模板之间切换的代价，而不是速度或正确率。如果同一场次中还有“视觉搜索（特征与联合）”，可以在反应时上看到同样的对比。",
            "discussionQuestions": [
                "目标只由颜色决定时，大家很可能不知不觉地在两种目标之间切换。目标由颜色和形状共同决定时，大多数人先收集完一种。每个目标都和之前一样清楚可见，为什么这时切换的代价变大了？",
                "先收集完一种目标，意味着在画面上要移动更远。为什么路更长，却仍可能是更好的策略？寻找隐蔽食物的动物这样做，会得到什么，又会失去什么？",
                "少数人在两个部分中都自由切换。这些人与其他人可能有什么不同？怎样检验？"
            ]
        }
    }
}
