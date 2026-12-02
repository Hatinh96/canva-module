#!/usr/bin/env python3
"""Write `templates-golden/open-packs/`: a small, curated set of open-licensed element packs of the Designer.

    python -I templates-golden/tools/build-open-packs.py <unpacked npm packages> [--out <folder>]

<unpacked npm packages> holds one folder per `npm pack` tarball, named like the tarball without `.tgz`, with the
usual `package/` inside (see OPEN-PACKS.md). The packages are only read as data; nothing in them is run, and every
SVG is parsed and rebuilt from an allow-list. Output: one folder per pack (SVG files and LICENSE.txt), `packs.json`
and `items.json` (rows shaped like the catalogue's `elements/` files). The folder is committed, so building the
catalogue needs no download. It is written as a whole; the same input gives the same bytes. The folder must stay
under MAX_BYTES. Pack versions, kinds and the mono colour follow Doory's `backend/data/element_packs.json`.
Standard library only, Python 3.10+.
"""
from __future__ import annotations

import argparse
import json
import re
import shutil
import sys
from pathlib import Path
from xml.etree import ElementTree as ET

MAX_BYTES = 1_500_000  # everything in the output folder
MAX_SVG_BYTES = 5_000  # heavy art is left out
MONO = "#7a64e0"
OUT = Path(__file__).resolve().parent.parent / "open-packs"
SVG_NS = "http://www.w3.org/2000/svg"
ET.register_namespace("", SVG_NS)

MIT_BODY = """Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
"""

# ---- the selection: `file-name: Vietnamese tags` -------------------------------------------------------------

# Fluent Emoji (flat), grouped; the first line of a group is the tags every member gets.
EMOJI = {
    "đồ ăn, thức uống, ẩm thực": """
avocado: bơ, trái cây; bacon: thịt xông khói; baguette-bread: bánh mì; banana: chuối; bell-pepper: ớt chuông
bento-box: cơm hộp; beer-mug: bia; birthday-cake: bánh sinh nhật, bánh kem; blueberries: việt quất
bottle-with-popping-cork: sâm panh, khai trương; bread: bánh mì; broccoli: bông cải; bubble-tea: trà sữa, trân châu
burrito: bánh cuốn; butter: bơ lạt; candy: kẹo; carrot: cà rốt; cheese-wedge: phô mai; cherries: anh đào, cherry
chocolate-bar: sô cô la; chopsticks: đũa; clinking-beer-mugs: cụng ly bia, nhậu; clinking-glasses: cụng ly, tiệc
cocktail-glass: cocktail; coconut: dừa; cooked-rice: cơm; cookie: bánh quy; cooking: trứng ốp la, nấu ăn
crab: cua, hải sản; croissant: bánh sừng bò; cucumber: dưa leo; cup-with-straw: nước ngọt, nước uống
cupcake: bánh kem nhỏ; curry-rice: cơm cà ri; custard: bánh flan; cut-of-meat: thịt; doughnut: bánh donut
dumpling: há cảo, bánh bao; ear-of-corn: bắp, ngô; egg: trứng; eggplant: cà tím; fork-and-knife: nhà hàng, ăn uống
fork-and-knife-with-plate: nhà hàng, bữa ăn; french-fries: khoai tây chiên; fried-shrimp: tôm chiên
garlic: tỏi; glass-of-milk: sữa; grapes: nho; green-apple: táo xanh; green-salad: salad, rau trộn
hamburger: burger; honey-pot: mật ong; hot-beverage: cà phê, trà nóng; hot-dog: xúc xích; hot-pepper: ớt, cay
ice: đá viên; ice-cream: kem; kiwi-fruit: kiwi; leafy-green: rau xanh; lemon: chanh vàng; lime: chanh
lobster: tôm hùm, hải sản; lollipop: kẹo mút; mango: xoài; meat-on-bone: thịt nướng; melon: dưa lưới
moon-cake: bánh trung thu; mushroom: nấm; onion: hành tây; oyster: hàu; pancakes: bánh kếp; peach: đào
peanuts: đậu phộng, lạc; pear: lê; pie: bánh nướng; pineapple: dứa, thơm; pizza: pizza; popcorn: bắp rang
pot-of-food: lẩu, món hầm; potato: khoai tây; poultry-leg: gà, đùi gà; red-apple: táo đỏ; rice-ball: cơm nắm
roasted-sweet-potato: khoai lang nướng; salt: muối; sandwich: bánh mì kẹp; shallow-pan-of-food: cơm chảo
shaved-ice: đá bào; shortcake: bánh kem; shrimp: tôm; soft-ice-cream: kem ốc quế; spaghetti: mì ý
spoon: muỗng, thìa; squid: mực; steaming-bowl: phở, mì, bún; strawberry: dâu tây; sushi: sushi
taco: taco; takeout-box: mang đi, giao đồ ăn; tangerine: quýt, cam; teacup-without-handle: trà
teapot: ấm trà; tomato: cà chua; tropical-drink: sinh tố, nước ép; tumbler-glass: rượu; waffle: bánh quế
watermelon: dưa hấu; wine-glass: rượu vang
""",
    "mua sắm, đồ vật": """
shopping-bags: túi mua sắm, khuyến mãi; shopping-cart: giỏ hàng, xe đẩy; money-bag: túi tiền; coin: xu
money-with-wings: tiền; dollar-banknote: tiền đô; credit-card: thẻ thanh toán; receipt: hóa đơn
label: nhãn giá; package: gói hàng, giao hàng; gem-stone: đá quý, kim cương; ring: nhẫn; crown: vương miện, vip
handbag: túi xách; purse: ví; clutch-bag: ví cầm tay; dress: váy đầm; womans-clothes: áo nữ; t-shirt: áo thun
jeans: quần jean; necktie: cà vạt; scarf: khăn; coat: áo khoác; high-heeled-shoe: giày cao gót
running-shoe: giày thể thao; mans-shoe: giày nam; womans-sandal: dép nữ; billed-cap: nón, mũ; glasses: mắt kính
sunglasses: kính râm; lipstick: son môi, mỹ phẩm; lotion-bottle: kem dưỡng; soap: xà phòng; bathtub: bồn tắm
shower: vòi sen; toothbrush: bàn chải; pill: thuốc; stethoscope: bác sĩ, y tế; syringe: tiêm
megaphone: loa, thông báo; loudspeaker: loa phát thanh; bell: chuông, nhắc nhở; calendar: lịch
spiral-calendar: lịch sự kiện; memo: ghi chú; pushpin: ghim; round-pushpin: ghim vị trí; paperclip: kẹp giấy
envelope: thư; e-mail: email; telephone-receiver: điện thoại, liên hệ; mobile-phone: di động
mobile-phone-with-arrow: gọi ngay; laptop: máy tính xách tay; television: tivi; camera: máy ảnh
camera-with-flash: chụp ảnh; movie-camera: quay phim; clapper-board: phim; microphone: micro, karaoke
headphone: tai nghe; musical-note: âm nhạc; musical-notes: nốt nhạc; guitar: đàn ghi ta; drum: trống
light-bulb: bóng đèn, ý tưởng; battery: pin; electric-plug: phích cắm; key: chìa khóa; locked: khóa
magnifying-glass-tilted-right: tìm kiếm; hammer-and-wrench: sửa chữa; toolbox: hộp đồ nghề; broom: vệ sinh
bubbles: bong bóng, giặt rửa; scissors: kéo, cắt tóc; paintbrush: cọ sơn; books: sách; open-book: sách mở
graduation-cap: tốt nghiệp, giáo dục; backpack: ba lô; briefcase: cặp, công việc; chart-increasing: tăng trưởng
bar-chart: biểu đồ; couch-and-lamp: sofa, nội thất; bed: giường; chair: ghế; door: cửa; candle: nến
red-paper-lantern: đèn lồng
""",
    "lễ hội, sự kiện, giải trí": """
wrapped-gift: quà tặng, hộp quà; party-popper: tiệc, ăn mừng; confetti-ball: pháo giấy; balloon: bóng bay
sparkles: lấp lánh; fireworks: pháo hoa; sparkler: pháo bông; firecracker: pháo, tết
red-envelope: lì xì, tết; christmas-tree: cây thông, giáng sinh; jack-o-lantern: bí ngô, halloween
ribbon: nơ; reminder-ribbon: ruy băng; admission-tickets: vé; ticket: vé, phiếu giảm giá; trophy: cúp, giải thưởng
1st-place-medal: huy chương vàng, hạng nhất; 2nd-place-medal: huy chương bạc; 3rd-place-medal: huy chương đồng
sports-medal: huy chương; bullseye: mục tiêu; soccer-ball: bóng đá; basketball: bóng rổ; volleyball: bóng chuyền
badminton: cầu lông; tennis: quần vợt; ping-pong: bóng bàn; bowling: bowling; boxing-glove: quyền anh
video-game: trò chơi; joystick: tay cầm game; game-die: xúc xắc; slot-machine: quay số, trúng thưởng
magic-wand: đũa thần; teddy-bear: gấu bông; kite: diều; artist-palette: hội họa; performing-arts: sân khấu
""",
    "ký hiệu, nhãn": """
new-button: mới, hàng mới; free-button: miễn phí; ok-button: đồng ý; cool-button: chất; on-arrow: đang mở
soon-arrow: sắp ra mắt; top-arrow: hàng đầu; vs-button: đối đầu; sos-button: khẩn cấp; id-button: định danh
check-mark-button: dấu tích, đúng; check-mark: dấu tích; cross-mark: sai, hủy; red-exclamation-mark: chú ý
double-exclamation-mark: quan trọng; red-question-mark: câu hỏi; warning: cảnh báo; no-entry: cấm vào
prohibited: cấm; no-smoking: cấm hút thuốc; recycling-symbol: tái chế; information: thông tin; wireless: wifi
restroom: nhà vệ sinh; mens-room: nhà vệ sinh nam; womens-room: nhà vệ sinh nữ; wheelchair-symbol: xe lăn
baby-symbol: em bé; plus: dấu cộng; minus: dấu trừ; multiply: dấu nhân; right-arrow: mũi tên phải
left-arrow: mũi tên trái; up-arrow: mũi tên lên; down-arrow: mũi tên xuống; play-button: phát
red-circle: tròn đỏ; green-circle: tròn xanh; yellow-circle: tròn vàng; eight-pointed-star: ngôi sao
sparkle: tia sáng; infinity: vô cực; copyright: bản quyền; registered: đã đăng ký
keycap-1: số 1; keycap-2: số 2; keycap-3: số 3; keycap-10: số 10
""",
    "thiên nhiên, con vật": """
blossom: hoa; bouquet: bó hoa; cherry-blossom: hoa anh đào, hoa đào; rose: hoa hồng; sunflower: hướng dương
tulip: hoa tulip; hibiscus: dâm bụt; lotus: hoa sen; herb: lá thơm; four-leaf-clover: cỏ bốn lá, may mắn
maple-leaf: lá phong; fallen-leaf: lá rụng; palm-tree: cây cọ; cactus: xương rồng; evergreen-tree: cây thông
deciduous-tree: cây xanh; potted-plant: chậu cây; seedling: mầm cây; sheaf-of-rice: lúa
butterfly: bướm; honeybee: ong; lady-beetle: bọ rùa; bird: chim; dove: bồ câu; parrot: vẹt; peacock: công
cat-face: mèo; dog-face: chó, cún; mouse-face: chuột, tý; ox: trâu, sửu; water-buffalo: trâu nước
tiger-face: hổ, dần; rabbit-face: thỏ; dragon: rồng, thìn; snake: rắn, tỵ; horse: ngựa, ngọ; goat: dê, mùi
monkey-face: khỉ, thân; rooster: gà trống, dậu; pig-face: heo, lợn, hợi; cow-face: bò; panda: gấu trúc
fish: cá; tropical-fish: cá cảnh; dolphin: cá heo; turtle: rùa; paw-prints: dấu chân, thú cưng; unicorn: kỳ lân
""",
    "địa điểm, du lịch, thời tiết": """
house: nhà; house-with-garden: nhà vườn; office-building: tòa nhà, văn phòng; convenience-store: cửa hàng tiện lợi
department-store: trung tâm thương mại; hotel: khách sạn; hospital: bệnh viện; school: trường học; bank: ngân hàng
bellhop-bell: lễ tân; automobile: ô tô, xe hơi; taxi: taxi; bus: xe buýt; delivery-truck: xe tải, giao hàng
motor-scooter: xe máy; motorcycle: mô tô; bicycle: xe đạp; airplane: máy bay, du lịch; ship: tàu thủy
rocket: tên lửa, khởi nghiệp; fuel-pump: xăng dầu; luggage: va li; world-map: bản đồ; compass: la bàn
beach-with-umbrella: bãi biển; camping: cắm trại; ferris-wheel: vòng quay; sun: nắng, mặt trời
sun-behind-cloud: nắng nhẹ; cloud-with-rain: mưa; rainbow: cầu vồng; snowflake: bông tuyết; fire: lửa, hot
high-voltage: tia chớp, flash sale; droplet: giọt nước; water-wave: sóng; star: ngôi sao; glowing-star: sao sáng
crescent-moon: trăng khuyết; full-moon: trăng tròn; umbrella-with-rain-drops: ô, dù; alarm-clock: đồng hồ báo thức
stopwatch: bấm giờ; hourglass-not-done: đồng hồ cát; watch: đồng hồ đeo tay
""",
    "cảm xúc, trái tim": """
grinning-face: cười; beaming-face-with-smiling-eyes: cười tươi; face-with-tears-of-joy: cười ra nước mắt
smiling-face-with-heart-eyes: mê, yêu thích; smiling-face-with-hearts: yêu; star-struck: choáng ngợp
face-savoring-food: ngon; partying-face: ăn mừng; smiling-face-with-sunglasses: ngầu; winking-face: nháy mắt
thinking-face: suy nghĩ; face-screaming-in-fear: bất ngờ, sốc; crying-face: khóc; hot-face: nóng; cold-face: lạnh
hundred-points: một trăm điểm; collision: nổ, bùng nổ; speech-balloon: bong bóng thoại; thought-balloon: suy nghĩ
red-heart: trái tim, yêu; sparkling-heart: tim lấp lánh; two-hearts: hai trái tim; heart-with-ribbon: tim thắt nơ
love-letter: thư tình, valentine; kiss-mark: nụ hôn
""",
    "bàn tay, cử chỉ": """
thumbs-up: thích, tuyệt; thumbs-down: không thích; clapping-hands: vỗ tay; folded-hands: cảm ơn
handshake: bắt tay, hợp tác; ok-hand: ổn; victory-hand: chiến thắng; raised-hand: giơ tay
backhand-index-pointing-down: chỉ xuống; backhand-index-pointing-right: chỉ sang phải
backhand-index-pointing-left: chỉ sang trái; backhand-index-pointing-up: chỉ lên
""",
}

TABLER = """
shopping-cart: giỏ hàng; shopping-bag: túi mua sắm; basket: giỏ; building-store: cửa hàng; tag: nhãn giá
tags: nhãn; discount: giảm giá; rosette-discount: huy hiệu giảm giá; percentage: phần trăm; gift: quà tặng
gift-card: thẻ quà tặng; ticket: vé, phiếu; receipt: hóa đơn; cash: tiền mặt; coin: xu; wallet: ví
credit-card: thẻ; qrcode: mã qr; barcode: mã vạch; truck-delivery: giao hàng; package: gói hàng
coffee: cà phê; cup: ly; glass-full: ly nước; beer: bia; bottle: chai; pizza: pizza; burger: burger
bowl: tô; chef-hat: đầu bếp; tools-kitchen-2: nhà hàng; cake: bánh kem; ice-cream: kem; meat: thịt
fish: cá; apple: táo, trái cây; salad: rau; bread: bánh mì; milk: sữa; soup: súp, canh
phone: điện thoại; phone-call: gọi ngay; mail: thư; message: tin nhắn; map-pin: địa chỉ, vị trí; map: bản đồ
world: toàn cầu, website; wifi: wifi; clock: giờ mở cửa; calendar-event: lịch, sự kiện; bell: chuông
speakerphone: loa, thông báo; star: ngôi sao; heart: yêu thích; thumb-up: thích; user: người dùng
users: khách hàng; crown: vip; award: giải thưởng; trophy: cúp; flame: hot; bolt: flash sale; sparkles: mới
confetti: pháo giấy; balloon: bóng bay; christmas-tree: giáng sinh; snowflake: tuyết; sun: nắng
moon: đêm; umbrella: ô dù; leaf: lá, tự nhiên; recycle: tái chế; parking: bãi đỗ xe; car: ô tô
motorbike: xe máy; bike: xe đạp; plane: máy bay; bed: phòng ngủ, khách sạn; bath: phòng tắm
pool: hồ bơi; barbell: phòng gym; yoga: yoga; massage: massage; scissors: cắt tóc, salon; hanger: thời trang
shirt: áo; shoe: giày; eyeglass: mắt kính; device-mobile: di động; device-tv: tivi; camera: máy ảnh
headphones: tai nghe; music: âm nhạc; movie: phim; device-gamepad-2: trò chơi; book: sách; school: giáo dục
stethoscope: y tế; pill: thuốc; paw: thú cưng; home: nhà; building: tòa nhà; key: chìa khóa
shield-check: bảo hành; lock: khóa; check: đúng; circle-check: hoàn tất; x: đóng; plus: thêm; minus: trừ
alert-triangle: cảnh báo; info-circle: thông tin; help-circle: hỏi đáp; arrow-right: mũi tên phải
arrow-left: mũi tên trái; arrow-up: mũi tên lên; arrow-down: mũi tên xuống; player-play: phát
search: tìm kiếm; settings: cài đặt; share: chia sẻ; download: tải về; link: liên kết; hand-click: bấm vào
"""

PHOSPHOR = """
shopping-cart: giỏ hàng; shopping-bag: túi mua sắm; storefront: cửa hàng; tag: nhãn giá; percent: phần trăm
seal-percent: giảm giá; gift: quà tặng; ticket: vé; receipt: hóa đơn; money: tiền; wallet: ví
credit-card: thẻ; qr-code: mã qr; truck: giao hàng; package: gói hàng; coffee: cà phê; beer-stein: bia
wine: rượu vang; martini: cocktail; pizza: pizza; hamburger: burger; bowl-food: tô cơm; cooking-pot: nồi
fork-knife: nhà hàng; cake: bánh kem; ice-cream: kem; cookie: bánh quy; bread: bánh mì; fish: cá
carrot: rau củ; orange-slice: cam; phone: điện thoại; envelope: thư; chat-circle: trò chuyện
map-pin: vị trí; globe: website; wifi-high: wifi; clock: giờ; calendar: lịch; bell: chuông
megaphone: thông báo; star: ngôi sao; heart: yêu thích; thumbs-up: thích; user: người; users-three: nhóm
crown: vip; medal: huy chương; trophy: cúp; fire: hot; lightning: flash sale; sparkle: mới
confetti: pháo giấy; balloon: bóng bay; tree-evergreen: giáng sinh; snowflake: tuyết; sun: nắng
moon-stars: đêm; flower-lotus: hoa sen, spa; leaf: tự nhiên; car: ô tô; motorcycle: xe máy; bicycle: xe đạp
airplane: máy bay; bed: khách sạn; bathtub: phòng tắm; barbell: gym; scissors: salon; t-shirt: áo
sneaker: giày; eyeglasses: kính; device-mobile: di động; camera: máy ảnh; headphones: tai nghe
music-notes: âm nhạc; film-slate: phim; game-controller: trò chơi; book-open: sách; graduation-cap: giáo dục
first-aid: y tế; pill: thuốc; paw-print: thú cưng; house: nhà; buildings: tòa nhà; key: chìa khóa
shield-check: bảo hành; check-circle: hoàn tất; warning: cảnh báo; info: thông tin; arrow-fat-right: mũi tên
hand-pointing: chỉ tay; seal-check: chính hãng; smiley: mặt cười
"""

PACKAGES = {
    "fluent": ("iconify-json-fluent-emoji-flat-1.2.6", "@iconify-json/fluent-emoji-flat", "1.2.6"),
    "tabler": ("tabler-icons-3.48.0", "@tabler/icons", "3.48.0"),
    "phosphor": ("phosphor-icons-core-2.1.1", "@phosphor-icons/core", "2.1.1"),
}

# `heart-with-ribbon` -> tags; names are checked against this before they become a path.
NAME = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*")

# ---- untrusted SVG -------------------------------------------------------------------------------------------

ELEMENTS = {"svg", "g", "defs", "path", "rect", "circle", "ellipse", "line", "polyline", "polygon",
            "linearGradient", "radialGradient", "stop", "clipPath"}
ATTRIBUTES = {
    "id", "d", "x", "y", "x1", "y1", "x2", "y2", "cx", "cy", "r", "rx", "ry", "fx", "fy", "width", "height",
    "points", "transform", "viewBox", "fill", "fill-opacity", "fill-rule", "clip-rule", "clip-path", "stroke",
    "stroke-width", "stroke-linecap", "stroke-linejoin", "stroke-miterlimit", "stroke-dasharray",
    "stroke-opacity", "opacity", "offset", "stop-color", "stop-opacity", "gradientUnits", "gradientTransform",
}
SAFE_VALUE = re.compile(r"[#A-Za-z0-9 .,()+\-_%\n\t]*")


def parse_svg(text: str) -> ET.Element:
    """Parse and check one SVG; anything outside the allow-list is a ValueError (nothing is repaired)."""
    if len(text) > 200_000 or "<!" in text or "<?" in text:
        raise ValueError("declaration, comment or oversized file")
    root = ET.fromstring(text)
    if root.tag != f"{{{SVG_NS}}}svg":
        raise ValueError("not an SVG")
    for element in root.iter():
        namespace, _, local = element.tag[1:].partition("}")
        if namespace != SVG_NS or local not in ELEMENTS:
            raise ValueError(f"element {local!r}")
        for key, value in element.attrib.items():
            if key == "class" and element is root:
                continue  # dropped when the file is rebuilt
            if key not in ATTRIBUTES or not SAFE_VALUE.fullmatch(value.replace("currentColor", "")):
                raise ValueError(f"attribute {key!r}")
            if "url" in value.lower() and not re.fullmatch(r"url\(#[A-Za-z0-9_-]+\)", value):
                raise ValueError("external reference")
    return root


def mono_svg(text: str, view: int) -> str:
    """An icon with explicit paint on every shape, in the one colour the editor recolours."""
    root = parse_svg(text)
    if root.get("viewBox") != f"0 0 {view} {view}":
        raise ValueError("unexpected viewBox")
    paint = ("fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin")
    inherited = {k: root.attrib[k] for k in paint if k in root.attrib}
    out = ET.Element(f"{{{SVG_NS}}}svg", width="24", height="24", viewBox=f"0 0 {view} {view}")
    # An invisible frame keeps every icon of a set the same size however much ink it has.
    ET.SubElement(out, f"{{{SVG_NS}}}rect", x="0", y="0", width=str(view), height=str(view), fill="none")
    for child in root:
        if len(child) or child.tag.rsplit("}", 1)[-1] in ("g", "defs"):
            raise ValueError("nested icon")
        attributes = {**inherited, **child.attrib}
        attributes.setdefault("fill", "#000000")
        if attributes["fill"] == "none" and attributes.get("stroke", "none") == "none":
            continue
        if attributes.get("stroke") == "none":
            attributes = {k: v for k, v in attributes.items() if not k.startswith("stroke")}
        for key in ("fill", "stroke"):
            if attributes.get(key, "none") != "none":
                attributes[key] = MONO
        ET.SubElement(out, child.tag, attributes)
    return ET.tostring(out, encoding="unicode")


def colour_svg(body: str, width: int, height: int) -> str:
    wrapped = f'<svg xmlns="{SVG_NS}" width="128" height="128" viewBox="0 0 {width} {height}">{body}</svg>'
    return ET.tostring(parse_svg(wrapped), encoding="unicode")


# ---- reading the packages ------------------------------------------------------------------------------------


def package_dir(source: Path, key: str) -> Path:
    folder, name, version = PACKAGES[key]
    root = source / folder / "package"
    meta = json.loads(read_text(root, "package.json"))
    if (meta.get("name"), meta.get("version")) != (name, version):
        raise SystemExit(f"{root}: expected {name}@{version}, found {meta.get('name')}@{meta.get('version')}")
    return root


def read_text(root: Path, relative: str) -> str:
    path = root / relative
    if path.is_symlink() or not path.resolve().is_relative_to(root.resolve()):
        raise SystemExit(f"{path}: not a plain file of the package")
    return path.read_text(encoding="utf-8")


def selection(text: str) -> list[tuple[str, list[str]]]:
    rows = []
    for entry in re.split(r"[;\n]", text):
        if not entry.strip():
            continue
        name, _, tags = entry.partition(":")
        name = name.strip()
        if not NAME.fullmatch(name):
            raise SystemExit(f"Bad name {name!r}")
        rows.append((name, [t.strip() for t in tags.split(",") if t.strip()]))
    return rows


def english(name: str) -> list[str]:
    return [word for word in name.split("-") if len(word) > 1 and word not in ("with", "of", "the")]


def mit_licence(copyright_line: str) -> str:
    return f"MIT License\n\n{copyright_line}\n\n{MIT_BODY}"


def package_licence(root: Path) -> str:
    text = read_text(root, "LICENSE")
    if "MIT License" not in text or "Permission is hereby granted, free of charge" not in text:
        raise SystemExit(f"{root}/LICENSE is no longer the MIT licence")
    return text


def alias(data: dict, name: str) -> dict:
    """An Iconify alias: its parent's drawing, possibly mirrored."""
    entry = data.get("aliases", {}).get(name)
    parent = data["icons"].get(entry["parent"]) if entry else None
    if parent is None or set(entry) - {"parent", "hFlip"}:
        raise SystemExit(f"Fluent Emoji has no {name!r}")
    if not entry.get("hFlip"):
        return parent
    width = int(parent.get("width", data["width"]))
    return {**parent, "body": f'<g transform="translate({width} 0) scale(-1 1)">{parent["body"]}</g>'}


def fluent(source: Path):
    root = package_dir(source, "fluent")
    info = json.loads(read_text(root, "info.json"))
    if info["license"]["spdx"] != "MIT" or info["author"]["name"] != "Microsoft Corporation":
        raise SystemExit("Fluent Emoji: licence or author changed")
    data = json.loads(read_text(root, "icons.json"))
    rows = []
    for group, text in EMOJI.items():
        shared = [t.strip() for t in group.split(",")]
        for name, tags in selection(text):
            icon = data["icons"].get(name) or alias(data, name)
            width, height = int(icon.get("width", data["width"])), int(icon.get("height", data["height"]))
            rows.append((name, tags + shared, lambda i=icon, w=width, h=height: colour_svg(i["body"], w, h)))
    # The iconify package ships no licence file: this is the text of microsoft/fluentui-emoji's LICENSE.
    return rows, mit_licence("Copyright (c) Microsoft Corporation.")


def icons(source: Path, key: str, text: str, path: str, view: int):
    root = package_dir(source, key)
    rows = [
        (name, tags + ["biểu tượng"], lambda n=name: mono_svg(read_text(root, path.format(n)), view))
        for name, tags in selection(text)
    ]
    return rows, package_licence(root)


PACKS = [
    {
        "id": "open-fluent-emoji", "name": "Hình emoji Fluent", "kind": "sticker", "style": "colour",
        "attribution": "Fluent Emoji: Copyright (c) Microsoft Corporation (MIT). Artwork packaged by Iconify.",
        "license_url": "https://github.com/microsoft/fluentui-emoji/blob/main/LICENSE",
        "source_url": "https://github.com/microsoft/fluentui-emoji",
        "load": fluent,
    },
    {
        "id": "open-tabler-outline", "name": "Biểu tượng nét Tabler", "kind": "icon", "style": "outline",
        "attribution": "Tabler Icons: Copyright (c) 2020-2026 Paweł Kuna (MIT).",
        "license_url": "https://github.com/tabler/tabler-icons/blob/main/LICENSE",
        "source_url": "https://tabler.io/icons",
        "load": lambda source: icons(source, "tabler", TABLER, "icons/outline/{}.svg", 24),
    },
    {
        "id": "open-phosphor-fill", "name": "Biểu tượng đặc Phosphor", "kind": "icon", "style": "filled",
        "attribution": "Phosphor Icons: Copyright (c) 2023 Phosphor Icons (MIT).",
        "license_url": "https://github.com/phosphor-icons/core/blob/main/LICENSE",
        "source_url": "https://phosphoricons.com",
        "load": lambda source: icons(source, "phosphor", PHOSPHOR, "assets/fill/{}-fill.svg", 256),
    },
]

# ---- writing -------------------------------------------------------------------------------------------------

PAINT = re.compile(r'\b(?:fill|stroke|stop-color)="(#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3}))"')


def colours(svg: str) -> list[str]:
    found: dict[str, None] = {}
    for value in PAINT.findall(svg):
        value = value.lower()
        found["#" + "".join(c * 2 for c in value[1:]) if len(value) == 4 else value] = None
    return list(found)


def dump(value) -> bytes:
    return (json.dumps(value, ensure_ascii=False, separators=(",", ":")) + "\n").encode("utf-8")


def build(source: Path):
    """Everything in memory first, so a failure leaves the output untouched."""
    packs, items, files, left_out = [], [], {}, []
    for spec in PACKS:
        slug = spec["id"]
        rows, licence = spec["load"](source)
        ref = {"id": slug, "slug": slug, "name": spec["name"]}
        first, count, seen = None, 0, set()
        for name, tags, make in rows:
            if name in seen:
                raise SystemExit(f"{slug}: {name!r} is listed twice")
            seen.add(name)
            try:
                svg = make()
            except (ValueError, ET.ParseError) as error:
                left_out.append(f"{slug}/{name}: {error}")
                continue
            data = svg.encode("utf-8")
            if len(data) > MAX_SVG_BYTES:
                left_out.append(f"{slug}/{name}: {len(data)} bytes")
                continue
            url = f"elements/{slug}/{name}.svg"
            files[f"{slug}/{name}.svg"] = data
            first = first or url
            count += 1
            used = colours(svg)
            box = 128 if spec["kind"] == "sticker" else 24
            items.append({
                "id": f"{slug}/{name}", "name": " ".join(w.capitalize() for w in name.split("-")),
                "kind": spec["kind"], "style": spec["style"], "pack": ref,
                "tags": list(dict.fromkeys(tags + english(name)))[:20],
                "svg_url": url, "width": box, "height": box, "colors": used, "is_recolorable": bool(used),
            })
        files[f"{slug}/LICENSE.txt"] = licence.replace("\r\n", "\n").encode("utf-8")
        packs.append({
            **ref, "kind": spec["kind"], "thumbnail_url": first, "element_count": count, "license": "MIT",
            "license_url": spec["license_url"], "attribution": spec["attribution"], "source_url": spec["source_url"],
        })
    return packs, items, files, left_out


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("packages", type=Path, help="folder of unpacked npm packages")
    parser.add_argument("--out", type=Path, default=OUT, help="default: templates-golden/open-packs")
    args = parser.parse_args()
    out = args.out.resolve()
    packs, items, files, left_out = build(args.packages.resolve())

    files["packs.json"], files["items.json"] = dump(packs), dump(items)
    size = sum(map(len, files.values()))
    if size > MAX_BYTES:
        raise SystemExit(f"The packs take {size} bytes, over the limit of {MAX_BYTES}")
    if out.exists():
        # Only a folder this script wrote is cleared.
        if any(out.iterdir()) and not (out / "packs.json").is_file():
            raise SystemExit(f"{out} exists and is not an output folder of this script")
        shutil.rmtree(out)
    for relative, data in files.items():
        target = out / relative
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)

    for line in left_out:
        print(f"left out {line}")
    for pack in packs:
        print(f"{pack['id']}: {pack['element_count']} elements")
    print(f"wrote {len(items)} elements, {len(files)} files, {size} bytes to {out}")


if __name__ == "__main__":
    main()
