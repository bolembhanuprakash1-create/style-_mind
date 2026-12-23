// Product data and order rules, used by both frontend and backend.
const HEX = { black: "#222", white: "#fdfdfd", blue: "#2f6fd6", red: "#d63a3a", green: "#2e8b57",
  yellow: "#f2c53d", orange: "#e8832b", brown: "#7a5236", grey: "#9a9a9a", pink: "#ef8fb0", navy: "#1f2a5c", maroon: "#7a1f35" };

const COLORS = Object.keys(HEX);
const CATS = {
  "t-shirt": [["round neck","v neck","polo","oversized","full sleeve","printed"], ["cotton","polyester","blended"], 249, "tshirts?|tees?"],
  hoodie: [["oversized","printed"], ["cotton","blended"], 899, "hoodies?"],
  shirt: [["full sleeve"], ["cotton","linen"], 699, "shirts?"],
  jeans: [["baggy","slim","straight","wide leg"], ["denim"], 799, "jeans"],
  pants: [["baggy","cargo","wide leg","jogger"], ["cotton","linen"], 599, "pants?|trousers?|joggers?"],
  shorts: [["cargo","sports","plain"], ["cotton","denim"], 349, "shorts"],
  skirt: [["pleated","a line","maxi"], ["cotton","denim"], 449, "skirts?"],
  "tank top": [["casual"], ["cotton"], 249, "tank ?tops?"],
  "men kurta": [["classic","festive"], ["cotton","silk"], 599, "men'?s? kurtas?|kurtas? for men"],
  sherwani: [["wedding","festive"], ["silk","blended"], 2499, "sherwanis?"],
  kurta: [["straight","anarkali","printed"], ["cotton","silk"], 499, "kurtas?|kurtis?"],
  saree: [["printed","floral","plain"], ["silk","cotton"], 899, "sarees?|saris?"],
  jacket: [["bomber","biker","puffer"], ["polyester","denim"], 1199, "jackets?"],
  top: [["crop","peplum","floral"], ["cotton","rayon"], 299, "tops?"],
  dress: [["a line","maxi","bodycon","floral","wrap","off shoulder","tiered","party"], ["cotton","rayon"], 699, "dress(es)?|frocks?|gowns?"],
  watch: [["analog","digital","chronograph","smart"], ["leather","steel","silicone"], 799, "watch(es)?"],
  electronics: [["headphones","earbuds","speaker","smartphone","laptop","power bank"], ["plastic","metal"], 999, "electronics|headphones?|earbuds|speakers?|smartphones?|phones?|laptops?|power ?banks?"]
};
const title = s => s.replace(/\b\w/g, c => c.toUpperCase());
const PHOTOS = `dress|red|sleeveless|1595777457583-95e059d581b8
dress|red|full sleeve|1612336307429-8a898d10e223
dress|red|strap|1527189919029-aeb3d997547d
dress|red|full sleeve|1594367650073-c48ef2de4674
dress|red|long|1622460432096-f6b772409e1f
dress|red|tube|1606480192262-e3b6a9f37142
dress|red|long|1783881210991-fe3c3c5759cd
dress|red|satin|1765229279658-7335ee3cdaf5
dress|white|button up|1532675432006-329c6fed7045
dress|white|long|1766365350485-72904d0529a7
dress|white|long|1726608870576-3cb08f5617b8
dress|white|floral|1762154057377-cc9d3dd6900c
dress|orange|long|1683660107856-cdad7a562d12
dress|blue|polka dot|1617383619176-593fe8bfcde4
dress|red|polka dot|1502716119720-b23a93e5fe1b
t-shirt|white|round neck|1581655353564-df123a1eb820
t-shirt|black|round neck|1618354691373-d851c5c3a990
t-shirt|white|round neck|1622445275463-afa2ab738c34
t-shirt|white|full sleeve|1620799140408-edc6dcb6d633
t-shirt|black|round neck|1618453292459-53424b66bb6a
t-shirt|green|round neck|1633966887768-64f9a867bdba
t-shirt|white|printed|1778426140719-26f148a046ce
shirt|white|button up|1602810318383-e386cc2a3ccf
shirt|blue|button up|1602810316693-3667c854239a
shirt|white|button up|1603252109612-24fa03d145c8
shirt|brown|collared|1776838103951-993ff1ffc916
shirt|blue|polo|1623658580851-3b25bf83b4ea
shirt|grey|flannel|1782226728289-f81457b760f5
hoodie|grey|pullover|1556821840-3a63f95609a7
hoodie|grey|zip|1564557287817-3785e38ec1f5
hoodie|brown|pullover|1578768079052-aa76e52ff62e
hoodie|white|pullover|1601063476271-a159c71ab0b3
hoodie|red|pullover|1783373315969-75c9f17ddae0
hoodie|white|pullover|1615397587950-3cbb55f95b77
jeans|blue|classic|1602293589930-45aad59ba3ab
jeans|blue|classic|1714143136372-ddaf8b606da7
jacket|blue|denim|1611312449408-fcece27cdbb7
jacket|blue|denim|1543076447-215ad9ba6923
jacket|blue|denim|1555583743-991174c11425
jacket|blue|denim|1614699745279-2c61bd9d46b5
jacket|blue|denim|1580644228275-2b826dbec5bf
jacket|blue|denim|1601036572102-f8cd483c9518
saree|green|traditional|1679006831648-7c9ea12e5807
saree|pink|traditional|1617627143750-d86bc21e42bb
saree|red|traditional|1619516388835-2b60acc4049e
saree|blue|traditional|1610189012906-4c0aa9b9781e
saree|red|traditional|1610030469839-f909584b43f1
saree|red|traditional|1646979200020-941e1deb2670
saree|red|traditional|1705164454907-a04fe248f675
t-shirt|white|oversized|1789110854086-fd55cb767e94
t-shirt|white|printed|1787682912838-4d0edf47cfbe
t-shirt|black|printed|1592492135673-55966d3b541a
jeans|blue|baggy|1765930863446-7ec401d9748d`;
const BASE = {'dress': 899, 't-shirt': 349, 'shirt': 699, 'hoodie': 999, 'jeans': 1099, 'jacket': 1499, 'saree': 1299};
const PRODUCTS = PHOTOS.split("\n").map((line, i) => {
  const [category, color, style, photo] = line.split("|");
  return { id: i + 1, category, color, style, fabric: "", name: title(`${color} ${style} ${category}`),
    img: `https://images.unsplash.com/photo-${photo}?w=500&h=600&fit=crop&q=75&fm=jpg`,
    price: BASE[category] + (i * 37) % 400, rating: (35 + (i * 7) % 15) / 10, stock: 25 };
});
// Extra items, ten per line. They have no photo, so the page draws them.
// Format: category | colour style, colour style, ...
const EXTRA = `dress|black bodycon,pink floral,navy a line,maroon party,yellow tiered,green maxi,blue wrap,red off shoulder,white a line,black party
jeans|blue baggy,black baggy,grey baggy,navy baggy,white baggy,brown baggy,green baggy,blue baggy,black baggy,grey baggy
t-shirt|black oversized,white polo,navy round neck,red v neck,green oversized,yellow printed,maroon polo,grey full sleeve,pink round neck,blue printed
watch|black analog,brown analog,navy chronograph,black digital,grey smart,white analog,pink smart,green chronograph,blue digital,maroon analog
shirt|white full sleeve,black full sleeve,blue full sleeve,navy full sleeve,pink full sleeve,green full sleeve,maroon full sleeve,grey full sleeve,brown full sleeve,yellow full sleeve
hoodie|black oversized,navy oversized,green oversized,pink oversized,maroon oversized,yellow printed,black printed,blue printed,orange printed,grey printed
pants|black cargo,green cargo,brown baggy,grey jogger,white wide leg,navy jogger,black baggy,maroon wide leg,brown cargo,blue baggy
shorts|black sports,navy sports,green cargo,brown cargo,blue plain,grey sports,white plain,red sports,black cargo,yellow plain
skirt|black pleated,blue a line,maroon maxi,white pleated,pink a line,green maxi,navy pleated,brown a line,red maxi,yellow pleated
kurta|red anarkali,blue straight,green printed,maroon anarkali,white straight,yellow printed,pink anarkali,navy straight,black printed,orange straight
saree|maroon plain,yellow floral,navy printed,orange plain,black floral,white printed,green plain,pink floral,blue printed,red plain
jacket|black biker,brown biker,navy bomber,green bomber,red puffer,black puffer,grey bomber,maroon biker,blue puffer,yellow puffer
top|white crop,black crop,pink peplum,red floral,yellow crop,blue peplum,green floral,maroon peplum,navy crop,orange floral`;
EXTRA.split("\n").forEach(line => {
  const [category, list] = line.split("|");
  list.split(",").forEach((item, n) => {
    const [color, ...words] = item.split(" "), style = words.join(" "), id = PRODUCTS.length + 1;
    const fabrics = CATS[category][1], fabric = fabrics[n % fabrics.length];
    PRODUCTS.push({ id, category, color, style, fabric, name: title(`${color} ${style} ${fabric} ${category}`),
      price: CATS[category][2] + (id * 37) % 400, rating: (35 + (id * 7) % 15) / 10, stock: 25 });
  });
});
// Ethnic and menswear items with Unsplash photos. Colour follows each photo's caption where it names one.
const ETHNIC = {
  kurta: "|1655288828238-21d86ec971c3 white|1667665970124-2273c6ef3489 |1667665970118-f55705003914 |1667665970121-c3504c519cda pink|1610047402714-307d99a677db",
  "men kurta": "green|1727835523545-70ee992b5763 red|1628250521470-28c1fc54616c black|1711044871601-301f9b0ecf91 yellow|1701365676249-9d7ab5022dec blue|1770359993283-a2c2f386584e |1727835523550-18478cacefa2",
  sherwani: "white|1760080838961-4208536db385 |1744804298516-991bf12847c8 white|1729347917808-e3e35a462fec blue|1785613590152-63d713bc94b4 white|1783188223691-8a233ee51cd8 |1783188223239-d27dbdd0b95a blue|1785613590868-21f188fad922",
  saree: "red|1618901185975-d59f7091bcfe |1727430228383-aa1fb59db8bf |1769275061202-cf3ef67d7279 red|1610030469983-98e550d6193c |1769275061721-bb6439d24ebc |1641699862936-be9f49b1c38d black|1610030469668-8e9f641aaf27 green|1609748340041-f5d61e061ebc"
};
Object.entries(ETHNIC).forEach(([category, list]) => {
  const [styles, fabrics, base] = CATS[category];
  list.split(" ").forEach((item, n) => {
    const [color, photo] = item.split("|"), id = PRODUCTS.length + 1, style = category === "saree" ? "traditional" : styles[n % styles.length];
    PRODUCTS.push({ id, category, color, style, fabric: "", name: title(`${color} ${style} ${category}`.trim()),
      img: `https://images.unsplash.com/photo-${photo}?w=500&h=600&fit=crop&q=75&fm=jpg`,
      price: base + (id * 37) % 400, rating: (35 + (id * 7) % 15) / 10, stock: 25 });
  });
});
// Electronics: type, colour, demo price.
[["headphones","black",1499],["headphones","white",1699],["earbuds","white",1299],["earbuds","black",999],
 ["speaker","blue",1199],["speaker","red",1399],["smartphone","black",9999],["smartphone","blue",12499],
 ["laptop","grey",32999],["laptop","black",45999],["power bank","black",899],["power bank","white",1099]
].forEach(([style, color, cost], n) => PRODUCTS.push({ id: PRODUCTS.length + 1, category: "electronics", color, style,
  fabric: "", name: title(`${color} ${style}`), price: cost, rating: (37 + (n * 7) % 13) / 10, stock: 25 }));
// Real dress photos from Unsplash. Colour and style follow each photo's own caption.
// The first ten replace the drawn dresses (same item numbers), the rest are new items.
const DRESS_PHOTOS = `black|long sleeve|1599662875272-64de8289f6d8
black|sleeveless|1623580674393-edf6eb7090f8
black|strap|1623609163841-5e69d8c62cc7
blue|long sleeve|1596703343725-7ca01bda9a45
blue|ball gown|1763625641016-b5070332bf70
blue|gown|1763625639768-7282f4f0deb7
blue|walking|1556437298-3c544908b65c
red|restaurant|1765229279773-b10038a84425
red|evening|1765229278001-a67a28fb8c06
black|casual|1533659828870-95ee305cee3e
black|bench look|1775203726277-b64baf5fe11c
black|street|1767899326872-bea51cc32800
black|classic|1743079701830-c4a45ddc11a1
black|simple|1656284518334-710b60cd63a0
black|city night|1786205381068-8d221b5e2d5f
blue|festive|1622079402559-8b9a7fad367c
blue|twirl|1783957813100-a8c43f314ffb
blue|field|1693163314237-697faad5b09a
blue|flowy|1779967412793-d7a95a3e8c72
blue|day|1678319527201-afe74fb0b9e7
blue|light park|1762342693452-c407e877cafd
blue|light pond|1762342694206-9836d65b5093
blue|light indoor|1763604996066-73160867c1fc
blue|summer|1625744282090-27e8d9e2830e
red|table|1761848572182-ae73d6f1cf7a
red|autumn|1586693231040-e89840e7d805
red|canal|1770286490888-1b69a412aa39`.split("\n");
const drawn = PRODUCTS.filter(p => p.category === "dress" && !p.img);
DRESS_PHOTOS.forEach((line, n) => {
  const [color, style, photo] = line.split("|");
  let p = drawn[n];
  if (!p) PRODUCTS.push(p = { id: PRODUCTS.length + 1, category: "dress", price: 699 + (PRODUCTS.length * 37) % 600,
    rating: (35 + (PRODUCTS.length * 7) % 15) / 10, stock: 25 });
  Object.assign(p, { color, style, fabric: "", name: title(`${color} ${style} dress`),
    img: `https://images.unsplash.com/photo-${photo}?w=500&h=600&fit=crop&q=75&fm=jpg` });
});
// Four more baggy jeans with real Unsplash photos (colour assumed blue).
["1774413511100-54f34b2912e5","1774128089567-eeb0f6dbe3c4","1762164130276-021d7c91cd89","1767899390509-892ad3978dfa"].forEach(photo =>
  PRODUCTS.push({ id: PRODUCTS.length + 1, category: "jeans", color: "blue", style: "baggy", fabric: "denim", name: "Baggy Jeans",
    price: 899 + (PRODUCTS.length * 37) % 400, rating: (35 + (PRODUCTS.length * 7) % 15) / 10, stock: 25,
    img: `https://images.unsplash.com/photo-${photo}?w=500&h=600&fit=crop&q=75&fm=jpg` }));
// Show no drawn clothing or watches: keep only items with a real photo (electronics load theirs later).
for (let i = PRODUCTS.length - 1; i >= 0; i--)
  if (!PRODUCTS[i].img && PRODUCTS[i].category !== "electronics") PRODUCTS.splice(i, 1);
// Pants, tank tops and skirts for men and women, with Unsplash photos.
[["pants", "Men's", "brown|1473966968600-fa801b869a1a grey|1493357335960-4583bfa6f8d9 |1711045011143-360364323f93 |1667586602976-732f9c4a3d76"],
 ["pants", "Women's", "pink|1594633312681-425c7b97ccd1 |1715532098035-a343b26eaeaa"],
 ["tank top", "Men's", "white|1601838165307-6a5a08616f97 white|1785355064366-68a094d13651"],
 ["tank top", "Women's", "yellow|1605154733982-8e32960646e7 |1724490056260-44bf1de2617e |1686972213857-18ae00d74921 white|1788517638620-8d1b5098c08e"],
 ["skirt", "Women's", "white|1775946259582-98246df06191 black|1772800468453-6c2f2820b8d2"],
 ["shorts", "Men's", "black|1715532098304-1e81e1f42600"]
].forEach(([category, who, list]) => list.split(" ").forEach(item => {
  const [color, photo] = item.split("|"), id = PRODUCTS.length + 1;
  PRODUCTS.push({ id, category, color, style: "casual", fabric: "", name: `${who} ${title(`${color} ${category}`.trim())}`,
    img: `https://images.unsplash.com/photo-${photo}?w=500&h=600&fit=crop&q=75&fm=jpg`,
    price: CATS[category][2] + (id * 37) % 400, rating: (35 + (id * 7) % 15) / 10, stock: 25 });
}));
// More menswear and jeans, to reach ten or close to it.
[["men kurta", "Men's Kurta", "|1744551358303-46edae8b374b |1774437563122-d31cda575cfe |1785651524113-ba55badb309b |1555447405-057915b40299"],
 ["sherwani", "Sherwani", "green|1793984386426-b89f9922ad87 |1681717055630-c62333c22fec |1677770100697-3d7a032a4c50"],
 ["jeans", "Blue Jeans", "blue|1624378439575-d8705ad7ae80 blue|1624378441864-6eda7eac51cb"]
].forEach(([category, name, list]) => list.split(" ").forEach(item => {
  const [color, photo] = item.split("|"), id = PRODUCTS.length + 1;
  PRODUCTS.push({ id, category, color, style: category === "jeans" ? "straight" : "festive", fabric: "", name,
    img: `https://images.unsplash.com/photo-${photo}?w=500&h=600&fit=crop&q=75&fm=jpg`,
    price: CATS[category][2] + (id * 37) % 400, rating: (35 + (id * 7) % 15) / 10, stock: 25 });
}));
const BRANDS = ["Urban Loom", "North Thread", "Kaveri", "Monsoon Lane", "Bluecrate"];
PRODUCTS.forEach(x => { x.brand = BRANDS[x.id % BRANDS.length]; x.off = 20 + (x.id * 7) % 45;
  x.mrp = Math.round(x.price * 100 / (100 - x.off)); });
const PAYMENTS = ["Cash on delivery", "Debit card", "Credit card", "UPI"];
const canCancel = o => !o.status && !o.delivered;
const canReturn = o => !o.status && o.delivered && Date.now() / 1000 - o.delivered < 7 * 86400;
