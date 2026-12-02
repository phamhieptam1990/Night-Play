/* NGÂN HÀNG TIẾNG ANH LỚP 3 (soạn tay, cần người duyệt; tự viết, không chép sách). Nạp SAU bank.js, nối thêm vào window.LEARN_BANK.
   Hàng: [kỹ năng, [lớp], diff, type, stem, đáp án đúng, [3 đáp án sai], nhãn, mã lỗi tuỳ chọn].
   Kỹ năng: dialogue (hội thoại, đọc ngắn, từ trong ngữ cảnh; mã "reading"), be_verb (ngữ pháp cơ bản; mã "grammar"). */
(function () {
  "use strict";
  var W = typeof window !== "undefined" ? window : globalThis, n = {}, out = [];
  function add(r) {
    var sk = r[0], tag = r[8] || (sk === "be_verb" ? "grammar" : "reading"); n[sk] = (n[sk] || 0) + 1;
    out.push({ id: "tanh-" + sk + "-g3-" + (n[sk] < 10 ? "0" : "") + n[sk], subj: "tanh", skill: sk, grades: r[1], diff: r[2], type: r[3],
      stem: r[4], answer: r[5], wrong: r[6].map(function (w) { return [w, tag]; }), lab: r[7] });
  }
  var D = "dialogue", B = "be_verb", R = "Choose the reply", FB = "Fill in the blank", RD = "Read and answer";
  [
    [D, [3], 1, "dialogue", "A: What colour is your bag? B: ___", "It’s blue.", ["Yes, it is.", "It’s a bag.", "I’m fine."], R],
    [D, [3], 1, "dialogue", "A: Do you like pizza? B: ___", "Yes, I do.", ["Yes, I am.", "Yes, it is.", "No, I can’t."], R],
    [D, [3], 1, "dialogue", "A: Is it a cat? B: Yes, ___.", "it is", ["I am", "it does", "they are"], FB],
    [D, [3], 2, "dialogue", "A: How many pens do you have? B: ___", "I have five pens.", ["I’m five years old.", "They are red.", "It’s on the desk."], R],
    [D, [3], 2, "dialogue", "A: Where is my bag? B: ___", "It’s under the chair.", ["It’s red.", "I’m fine.", "Yes, it is."], R],
    [D, [3], 2, "dialogue", "A: Who’s that? B: ___", "That’s my teacher.", ["It’s Monday.", "I’m nine.", "Yes, I do."], R],
    [D, [3], 1, "dialogue", "A: Nice to meet you. B: ___", "Nice to meet you, too.", ["Goodbye.", "I’m fine.", "Yes, please."], R],
    [D, [3], 1, "dialogue", "A: Thank you. B: ___", "You’re welcome.", ["Good night.", "I’m ten.", "It’s a book."], R],
    [D, [3], 1, "dialogue", "A: Goodbye! B: ___", "See you later.", ["Nice to meet you.", "I’m fine.", "It’s blue."], R],
    [D, [3], 2, "dialogue", "A: What’s this? B: ___", "It’s a rubber.", ["Yes, it is.", "I’m a rubber.", "They are rubbers."], R],
    [D, [3], 2, "dialogue", "A: What are these? B: ___", "They’re books.", ["It’s a book.", "Yes, they are.", "I’m a book."], R],
    [D, [3], 2, "dialogue", "A: May I come in? B: ___", "Yes, you can.", ["Sorry, I’m fine.", "It’s a door.", "No, thank you."], R],
    [D, [3], 1, "dialogue", "A: Open your book, please. B: ___", "Yes, teacher.", ["Yes, I do.", "I’m fine.", "It’s a book."], R],
    [D, [3], 2, "dialogue", "A: What’s your favourite colour? B: ___", "It’s green.", ["I’m green.", "It’s Monday.", "Yes, I do."], R],
    [D, [3], 1, "dialogue", "A: How are you today? B: ___", "I’m very well, thanks.", ["I’m nine today.", "It’s a day.", "My name is Nam."], R],
    [D, [3], 2, "dialogue", "A: What’s his name? B: ___", "His name is Nam.", ["I’m Nam.", "He’s fine.", "It’s a name."], R],
    [D, [3], 2, "dialogue", "A: Do you have a pet? B: Yes, I ___ a dog.", "have", ["am", "has", "is"], FB],
    [D, [3], 2, "dialogue", "A: Where are you from? B: ___", "I’m from Viet Nam.", ["I’m eight.", "My name is Linh.", "Yes, I am."], R],
    [D, [3], 2, "dialogue", "A: Let’s play football! B: ___", "Great idea!", ["It’s a ball.", "Goodbye.", "I’m football."], R],
    [D, [3], 1, "dialogue", "A: Would you like some water? B: No, ___.", "thank you", ["please", "hello", "welcome"], FB],
    [D, [3], 1, "dialogue", "A: Happy birthday! B: ___", "Thank you!", ["You’re welcome.", "Goodbye.", "It’s blue."], R],
    [D, [3], 2, "dialogue", "A: Where’s the cat? B: ___", "It’s on the sofa.", ["It’s a cat.", "Yes, it is.", "I’m fine."], R],
    [D, [3], 3, "dialogue", "A: Is she your sister? B: No, she ___. She is my cousin.", "isn’t", ["doesn’t", "aren’t", "don’t"], FB],
    [D, [3], 3, "dialogue", "A: Are these your shoes? B: Yes, they ___.", "are", ["is", "do", "am"], FB],
    [D, [3], 3, "dialogue", "A: Can you ride a bike? B: No, I ___.", "can’t", ["don’t", "isn’t", "am not"], FB],
    [D, [3], 3, "dialogue", "A: Do you like fish? B: No, I ___. I like chicken.", "don’t", ["can’t", "isn’t", "am not"], FB],
    [D, [3], 2, "choose", "Hi, I’m Lan. I’m eight. I have a cat. How old is Lan?", "Eight", ["Nine", "Ten", "A cat"], RD],
    [D, [3], 2, "choose", "Nam has a red kite and a blue ball. What does Nam have?", "A kite and a ball", ["Two kites", "A cat", "Two balls"], RD],
    [D, [3], 2, "choose", "It is Monday. Mai goes to school. On Sunday she stays home. When does Mai go to school?", "On Monday", ["On Sunday", "At night", "At home"], RD],
    [D, [3], 3, "choose", "Tom likes apples but he does not like bananas. What does Tom like?", "Apples", ["Bananas", "Both", "Oranges"], RD],
    [D, [3], 3, "choose", "My room is small. It has a bed, a desk and a lamp. What is in the room?", "A bed, a desk, a lamp", ["A sofa", "Two beds", "A TV"], RD],
    [D, [3], 3, "choose", "Ba has a dog. The dog is brown. It likes bones. What does the dog like?", "Bones", ["Cats", "Rice", "Milk"], RD],
    [D, [3], 2, "choose", "Which word is a colour?", "purple", ["pencil", "pizza", "puppy"], "Choose"],
    [D, [3], 2, "choose", "Which word is a school thing?", "ruler", ["rabbit", "rice", "rain"], "Choose"],
    [D, [3], 2, "choose", "Which word is a family member?", "uncle", ["umbrella", "up", "under"], "Choose", "word"],
    [D, [3], 3, "choose", "Which sentence is correct?", "I have a pen.", ["I has a pen.", "I are a pen.", "I having pen."], "Choose", "grammar"],
    [D, [3], 3, "choose", "Which sentence is correct?", "She likes cats.", ["She like cats.", "She are cats.", "She likes cat is."], "Choose", "grammar"],
    [D, [3], 3, "choose", "Put the words in order: is / my / This / bag", "This is my bag.", ["Bag my is this.", "My bag this is.", "This my is bag."], "Order", "grammar"],
    [D, [3], 3, "choose", "Put the words in order: you / How / are / ?", "How are you?", ["You how are?", "Are you how?", "How you are?"], "Order", "grammar"],
    [B, [3], 1, "fill_blank", "I ___ a pupil.", "am", ["is", "are", "be"], FB],
    [B, [3], 1, "fill_blank", "He ___ my brother.", "is", ["am", "are", "be"], FB],
    [B, [3], 1, "fill_blank", "They ___ my friends.", "are", ["is", "am", "be"], FB],
    [B, [3], 1, "fill_blank", "This ___ my pen.", "is", ["am", "are", "be"], FB],
    [B, [3], 2, "fill_blank", "These ___ my books.", "are", ["is", "am", "be"], FB],
    [B, [3], 1, "fill_blank", "My name ___ Tom.", "is", ["am", "are", "be"], FB],
    [B, [3], 1, "fill_blank", "We ___ in class 3A.", "are", ["is", "am", "be"], FB],
    [B, [3], 2, "fill_blank", "___ it a cat?", "Is", ["Are", "Am", "Be"], FB],
    [B, [3], 2, "fill_blank", "___ they your friends?", "Are", ["Is", "Am", "Be"], FB],
    [B, [3], 1, "fill_blank", "That ___ my teacher.", "is", ["am", "are", "be"], FB],
    [B, [3], 1, "fill_blank", "Mai ___ eight years old.", "is", ["am", "are", "be"], FB],
    [B, [3], 1, "fill_blank", "How old ___ you?", "are", ["is", "am", "be"], FB],
    [B, [3], 1, "fill_blank", "What ___ your name?", "is", ["am", "are", "be"], FB],
    [B, [3], 1, "fill_blank", "You ___ my best friend.", "are", ["is", "am", "be"], FB],
    [B, [3], 2, "fill_blank", "The books ___ on the shelf.", "are", ["is", "am", "be"], FB],
    [B, [3], 2, "fill_blank", "The bag ___ blue.", "is", ["am", "are", "be"], FB],
    [B, [3], 3, "fill_blank", "She ___ not at home.", "is", ["am", "are", "be"], FB],
    [B, [3], 1, "fill_blank", "I ___ happy today.", "am", ["is", "are", "be"], FB],
    [B, [3], 3, "fill_blank", "I ___ not a teacher. I am a pupil.", "am", ["is", "are", "do"], FB],
    [B, [3], 3, "fill_blank", "It ___ not a dog. It is a cat.", "is", ["are", "am", "do"], FB],
    [B, [3], 3, "fill_blank", "I ___ two sisters.", "have", ["am", "is", "has"], FB],
    [B, [3], 3, "fill_blank", "Nam ___ a new bike.", "has", ["have", "am", "are"], FB],
    [B, [3], 2, "fill_blank", "I ___ to school by bus.", "go", ["goes", "going", "am go"], FB],
    [B, [3], 3, "fill_blank", "She ___ English every day.", "learns", ["learn", "learning", "am learn"], FB],
  ].forEach(add);
  W.LEARN_BANK = (W.LEARN_BANK || []).concat(out);
})();
