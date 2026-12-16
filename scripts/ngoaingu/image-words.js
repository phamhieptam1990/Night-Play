// Danh từ cụ thể nhìn được để minh hoạ ảnh. Mục "từ=cụm tìm" khi cần tránh sai nghĩa; ngăn cách bằng dấu phẩy.
const RAW = `
dog,cat,bird,shark,horse,cow,pig,sheep,duck,rabbit,mouse=mouse animal,monkey,elephant,tiger,lion,bear=brown bear,snake,frog,bee=honey bee,spider,turtle,whale,wolf,deer,
fish=fish animal,goat,fox,owl,eagle,penguin,dolphin,crab,camel,giraffe,zebra,kangaroo,squirrel,ant=ant insect,snail,parrot,swan,crow,hen=hen bird,donkey,hippo,crocodile,octopus,jellyfish,
panda,koala,gorilla,goose,pigeon,seagull,lizard,ladybug,mosquito,butterfly,
bread,rice=bowl of cooked rice,soup=bowl of soup,egg=chicken egg,fruit=fruit basket,vegetable=fresh vegetables,milk=glass of milk,coffee=cup of coffee,tea=cup of tea,water=glass of water,
sugar=sugar cubes,salt=salt shaker,apple=apple fruit,banana,orange=orange fruit,grape=grapes,lemon,strawberry,tomato,potato,carrot,onion=onion vegetable,garlic,cucumber,pumpkin,corn=corn cob,
mushroom,cabbage,pepper=bell pepper,pineapple,watermelon,mango,peach=peach fruit,pear=pear fruit,cherry=cherry fruit,coconut,lettuce,broccoli,pizza,hamburger,sandwich,noodles=noodles dish,
pasta,cake=birthday cake,cookie=cookie biscuit,chocolate=chocolate bar,cheese,butter,honey=honey jar,jam=jam jar,salad,steak=beef steak,sausage,bacon,pancake=pancakes,toast=toast bread,
juice=glass of orange juice,beer=glass of beer,wine=glass of wine,popcorn,sushi,yogurt,spoon,fork,knife=kitchen knife,plate=dinner plate,bowl=empty bowl,cup=tea cup,mug=coffee mug,
glass=drinking glass,bottle=plastic bottle,chopsticks,pan=frying pan,pot=cooking pot,oven=kitchen oven,kettle=electric kettle,fridge=refrigerator,microwave=microwave oven,
head=human head,eye=human eye,ear=human ear,nose=human nose,mouth=human mouth,tooth=human teeth,hair=long hair,neck=human neck,shoulder=human shoulder,arm=human arm,hand=human hand,
finger=human finger,stomach=human belly,leg=human leg,knee=human knee,foot=human foot,skin=human skin,tongue=human tongue,thumb=human thumb,toe=human toes,beard,elbow=human elbow,
house=house building,room=living room interior,kitchen=kitchen interior,bathroom=bathroom interior,bedroom=bedroom interior,door=wooden door,window=window house,table=wooden table,
chair=chair furniture,bed=bed bedroom,lamp=table lamp,floor=wooden floor,wall=brick wall,roof=house roof,garden=garden flowers,key=door key,sofa,shelf=bookshelf,mirror=wall mirror,
carpet=carpet rug,pillow,blanket,curtain=window curtain,clock=wall clock,candle=candle flame,towel,soap=bar of soap,toilet=toilet bathroom,bathtub,stairs=staircase,balcony,
fence=garden fence,ladder,broom,bucket,basket,
classroom,blackboard=blackboard school,book=open book,notebook,pen=ballpoint pen,pencil,library=library books,backpack=school backpack,ruler=ruler measuring,eraser,scissors,globe=world globe,
dictionary=dictionary book,envelope,calendar,map=world map,desk=office desk,
ticket=train ticket,passport,airport=airport terminal,suitcase,luggage,hotel=hotel building,beach,mountain=mountain landscape,train,bus=city bus,taxi=taxi car,tent=camping tent,
airplane,bicycle,motorcycle,car=passenger car,truck,ship=cargo ship,boat,helicopter,subway=subway train,
shop=shop storefront,market=street market,supermarket=supermarket aisle,shirt=shirt clothing,shoes,bag=handbag,wallet,money=banknotes,coin,umbrella,
sun=sun sky,rain=rain drops,snow=snow landscape,wind=windmill,cloud=clouds,storm=storm clouds,rainbow,fog=foggy forest,ice=ice cubes,lightning,
dress=dress clothing,skirt=skirt clothing,pants=trousers,jeans,jacket=jacket clothing,coat=winter coat,sweater=knit sweater,t-shirt,socks,hat,glasses=eyeglasses,scarf=wool scarf,gloves,
belt=leather belt,tie=necktie,uniform=school uniform,button=sewing button,zipper,sandals,boots,suit=business suit,pajamas,ring=jewelry ring,necklace,bracelet,watch=wristwatch,
hospital=hospital building,pharmacy,medicine=medicine bottle,pill=pills,bandage,thermometer,ambulance,stethoscope,syringe,wheelchair,
computer=desktop computer,laptop,phone=telephone,smartphone,screen=computer monitor,keyboard=computer keyboard,printer,camera,battery,robot=robot toy,headphones,television,radio,microphone,
tree,flower,grass=green grass,leaf,forest,river,lake,sea,ocean,island,moon,star=stars night sky,stone,sand=sand dunes,fire=campfire,wave=ocean wave,valley,desert,waterfall,volcano,
rose=rose flower,sunflower,cactus,bamboo=bamboo grove,seed=seeds,hill,cave,cliff,
chef=chef cooking,doctor=doctor stethoscope,nurse=nurse hospital,teacher=teacher classroom,farmer=farmer field,pilot=airline pilot,firefighter,police=police officer,dentist,mechanic=car mechanic,
football=football ball,basketball=basketball ball,tennis=tennis racket,guitar,piano,violin,drum,balloon,kite,chess=chess board,puzzle=jigsaw puzzle,toy=toys,doll,
street=city street,road,bridge,building=skyscraper,station=train station,bank=bank building,park=city park,museum=museum building,restaurant=restaurant interior,church=church building,
castle,tower,fountain,statue,lighthouse,windmill,village,farm,barn,stadium,playground,zoo,aquarium,
newspaper,magazine,postcard,poster,painting=painting canvas,gift=gift box,flag,trophy,medal,crown,sword,hammer,saw=hand saw,screw,nail=iron nail,drill=power drill,axe,rope,chain,
padlock,needle=sewing needle,flashlight,magnet,telescope,microscope,compass,brick=bricks,wood=wood logs,box=cardboard box,bench=park bench,traffic-light=traffic light,elevator,escalator,
tunnel,harbor,fireplace,lightbulb=light bulb,teddy-bear=teddy bear,
`;
const PEOPLE = new Set(['chef','doctor','nurse','teacher','farmer','pilot','firefighter','police','dentist','mechanic','beard','hair','head','eye','ear','nose','mouth','tooth','neck',
  'shoulder','arm','hand','finger','stomach','leg','knee','foot','skin','tongue','thumb','toe','elbow']);
const list = RAW.replace(/\n/g, '').split(',').map(s => s.trim()).filter(Boolean).map(s => {
  const [w, q] = s.split('=');
  return { w: w.replace(/-/g, ' ').trim() === 'traffic light' || w === 'teddy-bear' || w === 'traffic-light' ? w.replace(/-/g, ' ') : w, q: q || w.replace(/-/g, ' ') };
});
module.exports = { list, PEOPLE };
