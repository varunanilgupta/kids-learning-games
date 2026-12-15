(function () {
  window.BRP = window.BRP || {};

  const SOLAR_OBJECTS = [
    {
      id: "sun",
      name: "The Sun",
      emoji: "☀️",
      color: "#facc15",
      tagline: "Our Giant Glowing Star!",
      fact: "Hi! I am the Sun! I am a giant ball of hot glowing gas at the center of our Solar System. I give Earth light and warm sunshine every day!",
      svg: `<svg width="96" height="96" viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="30" fill="#facc15" stroke="#f97316" stroke-width="5"/>
        <g stroke="#f59e0b" stroke-width="5" stroke-linecap="round">
          <line x1="50" y1="6" x2="50" y2="15"/><line x1="50" y1="85" x2="50" y2="94"/>
          <line x1="6" y1="50" x2="15" y2="50"/><line x1="85" y1="50" x2="94" y2="50"/>
          <line x1="19" y1="19" x2="26" y2="26"/><line x1="74" y1="74" x2="81" y2="81"/>
          <line x1="81" y1="19" x2="74" y2="26"/><line x1="26" y1="74" x2="19" y2="81"/>
        </g>
        <circle cx="41" cy="45" r="3.5" fill="#7c2d12"/><circle cx="59" cy="45" r="3.5" fill="#7c2d12"/>
        <path d="M 40 57 Q 50 65 60 57" fill="none" stroke="#7c2d12" stroke-width="3.5" stroke-linecap="round"/>
      </svg>`
    },
    {
      id: "mercury",
      name: "Mercury",
      emoji: "🪨",
      color: "#94a3b8",
      tagline: "1st Planet • Closest & Smallest!",
      fact: "I am Mercury, the smallest planet and the very closest to the Sun! Because I am so close, I zoom around the Sun super fast!",
      svg: `<svg width="90" height="90" viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="32" fill="#94a3b8" stroke="#475569" stroke-width="4"/>
        <circle cx="35" cy="36" r="6" fill="#cbd5e1"/><circle cx="65" cy="64" r="7" fill="#64748b"/>
        <circle cx="42" cy="47" r="3" fill="#0f172a"/><circle cx="58" cy="47" r="3" fill="#0f172a"/>
        <path d="M 42 58 Q 50 64 58 58" fill="none" stroke="#0f172a" stroke-width="3" stroke-linecap="round"/>
      </svg>`
    },
    {
      id: "venus",
      name: "Venus",
      emoji: "🌟",
      color: "#fbbf24",
      tagline: "2nd Planet • Brightest & Hottest!",
      fact: "I am Venus! I am wrapped in thick golden clouds, which makes me the brightest planet in the night sky and the hottest planet of all!",
      svg: `<svg width="90" height="90" viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="35" fill="#fbbf24" stroke="#d97706" stroke-width="4"/>
        <path d="M 22 40 Q 50 32 78 40" fill="none" stroke="#fde68a" stroke-width="5" stroke-linecap="round"/>
        <path d="M 24 62 Q 50 70 76 62" fill="none" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/>
        <circle cx="41" cy="48" r="3" fill="#78350f"/><circle cx="59" cy="48" r="3" fill="#78350f"/>
        <path d="M 43 56 Q 50 61 57 56" fill="none" stroke="#78350f" stroke-width="3" stroke-linecap="round"/>
      </svg>`
    },
    {
      id: "earth",
      name: "Earth",
      emoji: "🌍",
      color: "#38bdf8",
      tagline: "3rd Planet • Our Home!",
      fact: "I am Earth, your home planet! I have blue oceans, green forests, fluffy clouds, and one friendly Moon. I am just right for life!",
      svg: `<svg width="90" height="90" viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="36" fill="#0ea5e9" stroke="#0369a1" stroke-width="4"/>
        <path d="M 28 36 Q 40 24 48 36 Q 46 50 32 52 Z" fill="#22c55e"/>
        <path d="M 56 42 Q 72 34 76 54 Q 65 68 55 58 Z" fill="#22c55e"/>
        <circle cx="42" cy="46" r="3" fill="#0f172a"/><circle cx="58" cy="46" r="3" fill="#0f172a"/>
        <path d="M 42 58 Q 50 65 58 58" fill="none" stroke="#0f172a" stroke-width="3" stroke-linecap="round"/>
      </svg>`
    },
    {
      id: "mars",
      name: "Mars",
      emoji: "🔴",
      color: "#ef4444",
      tagline: "4th Planet • The Red Planet!",
      fact: "I am Mars, the Red Planet! My ground is covered in rusty red dust, and I have giant volcanoes and cool robot rovers exploring me!",
      svg: `<svg width="90" height="90" viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="34" fill="#ef4444" stroke="#991b1b" stroke-width="4"/>
        <circle cx="34" cy="34" r="6" fill="#fca5a5" opacity="0.5"/>
        <circle cx="64" cy="64" r="5" fill="#b91c1c"/>
        <circle cx="41" cy="47" r="3" fill="#450a0a"/><circle cx="59" cy="47" r="3" fill="#450a0a"/>
        <path d="M 43 58 Q 50 64 57 58" fill="none" stroke="#450a0a" stroke-width="3" stroke-linecap="round"/>
      </svg>`
    },
    {
      id: "jupiter",
      name: "Jupiter",
      emoji: "🟠",
      color: "#fb923c",
      tagline: "5th Planet • Biggest Giant!",
      fact: "Whoa! I am Jupiter, the biggest planet in the entire Solar System! I have colourful striped clouds and a huge swirling storm called the Great Red Spot!",
      svg: `<svg width="94" height="94" viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="39" fill="#fdba74" stroke="#c2410c" stroke-width="4"/>
        <path d="M 16 37 Q 50 31 84 37" fill="none" stroke="#ea580c" stroke-width="6"/>
        <path d="M 14 57 Q 50 63 86 57" fill="none" stroke="#c2410c" stroke-width="6"/>
        <ellipse cx="66" cy="62" rx="9" ry="6" fill="#dc2626"/>
        <circle cx="40" cy="46" r="3.2" fill="#431407"/><circle cx="58" cy="46" r="3.2" fill="#431407"/>
        <path d="M 42 54 Q 50 60 58 54" fill="none" stroke="#431407" stroke-width="3" stroke-linecap="round"/>
      </svg>`
    },
    {
      id: "saturn",
      name: "Saturn",
      emoji: "🪐",
      color: "#fcd34d",
      tagline: "6th Planet • King of Rings!",
      fact: "I am Saturn! Look at my giant, shiny rings! My rings are made of billions of sparkling pieces of ice and space rock!",
      svg: `<svg width="112" height="90" viewBox="0 0 120 100" aria-hidden="true">
        <ellipse cx="60" cy="54" rx="52" ry="14" fill="none" stroke="#f59e0b" stroke-width="9" transform="rotate(-14 60 54)"/>
        <circle cx="60" cy="50" r="28" fill="#fde68a" stroke="#d97706" stroke-width="4"/>
        <path d="M 10 59 Q 60 76 110 47" fill="none" stroke="#fbbf24" stroke-width="7" stroke-linecap="round"/>
        <circle cx="52" cy="46" r="3" fill="#78350f"/><circle cx="68" cy="46" r="3" fill="#78350f"/>
        <path d="M 53 55 Q 60 60 67 55" fill="none" stroke="#78350f" stroke-width="3" stroke-linecap="round"/>
      </svg>`
    },
    {
      id: "uranus",
      name: "Uranus",
      emoji: "🧊",
      color: "#67e8f9",
      tagline: "7th Planet • Spins on its Side!",
      fact: "I am Uranus, an icy blue-green giant! Do you know my silly secret? I roll around the Sun spinning on my side like a rolling ball!",
      svg: `<svg width="94" height="94" viewBox="0 0 100 100" aria-hidden="true">
        <ellipse cx="50" cy="50" rx="12" ry="44" fill="none" stroke="#a5f3fc" stroke-width="4" transform="rotate(15 50 50)"/>
        <circle cx="50" cy="50" r="30" fill="#22d3ee" stroke="#0891b2" stroke-width="4"/>
        <circle cx="42" cy="47" r="3" fill="#083344"/><circle cx="58" cy="47" r="3" fill="#083344"/>
        <path d="M 43 56 Q 50 61 57 56" fill="none" stroke="#083344" stroke-width="3" stroke-linecap="round"/>
      </svg>`
    },
    {
      id: "neptune",
      name: "Neptune",
      emoji: "🔵",
      color: "#3b82f6",
      tagline: "8th Planet • Windy & Deep Blue!",
      fact: "I am Neptune, the farthest planet from the Sun! I am deep ocean blue, super cold, and have the fastest supersonic winds in the Solar System!",
      svg: `<svg width="90" height="90" viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="34" fill="#2563eb" stroke="#1e3a8a" stroke-width="4"/>
        <path d="M 26 40 Q 45 35 68 42" fill="none" stroke="#93c5fd" stroke-width="4" stroke-linecap="round"/>
        <circle cx="41" cy="48" r="3" fill="#ffffff"/><circle cx="59" cy="48" r="3" fill="#ffffff"/>
        <path d="M 43 59 Q 50 64 57 59" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
      </svg>`
    },
    {
      id: "moon",
      name: "The Moon",
      emoji: "🌕",
      color: "#e2e8f0",
      tagline: "Earth's Night Sky Buddy!",
      fact: "I am Earth's Moon! I travel around Earth and glow in the night sky by reflecting light from the Sun!",
      svg: `<svg width="88" height="88" viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="33" fill="#f1f5f9" stroke="#94a3b8" stroke-width="4"/>
        <circle cx="34" cy="34" r="6" fill="#cbd5e1"/><circle cx="64" cy="64" r="7" fill="#cbd5e1"/>
        <circle cx="42" cy="48" r="3" fill="#334155"/><circle cx="58" cy="48" r="3" fill="#334155"/>
        <path d="M 43 58 Q 50 64 57 58" fill="none" stroke="#334155" stroke-width="3" stroke-linecap="round"/>
      </svg>`
    }
  ];

  /* ==================== ENGLISH: ONE AND MANY (22 PUZZLES) ==================== */
  const ENGLISH_ONE_MANY_BANK = [
    {
      one: "1 Cat", manyPrompt: "3 ___", icon: "🐱", count: 3, answer: "Cats", distractors: ["Cates", "Cat"],
      hint: "For most words, just add S at the end when there is more than one!",
      rule: "One cat, three cats! We add S to make Cats!"
    },
    {
      one: "1 Star", manyPrompt: "5 ___", icon: "⭐", count: 5, answer: "Stars", distractors: ["Stares", "Star"],
      hint: "One star, many... add S at the end!",
      rule: "One star, five stars! Adding S means more than one!"
    },
    {
      one: "1 Apple", manyPrompt: "4 ___", icon: "🍎", count: 4, answer: "Apples", distractors: ["Apple", "Appless"],
      hint: "We have 4 apples! Look for the word ending in S.",
      rule: "One apple, four apples! Just add S!"
    },
    {
      one: "1 Dog", manyPrompt: "2 ___", icon: "🐶", count: 2, answer: "Dogs", distractors: ["Doges", "Dog"],
      hint: "Two happy puppies! Add S to Dog.",
      rule: "One dog, two dogs!"
    },
    {
      one: "1 Rocket", manyPrompt: "3 ___", icon: "🚀", count: 3, answer: "Rockets", distractors: ["Rocketes", "Rocket"],
      hint: "Add S to Rocket when there are 3!",
      rule: "One rocket, three rockets! Blast off!"
    },
    {
      one: "1 Car", manyPrompt: "4 ___", icon: "🏎️", count: 4, answer: "Cars", distractors: ["Cares", "Car"],
      hint: "Four speedy race cars! Add S at the end.",
      rule: "One car, four cars! Vroom vroom!"
    },
    {
      one: "1 Book", manyPrompt: "5 ___", icon: "📘", count: 5, answer: "Books", distractors: ["Bookes", "Book"],
      hint: "Five story books! Add S to Book.",
      rule: "One book, five books!"
    },
    {
      one: "1 Tree", manyPrompt: "3 ___", icon: "🌳", count: 3, answer: "Trees", distractors: ["Tree", "Treez"],
      hint: "Three tall green trees! Add S at the end.",
      rule: "One tree, three trees!"
    },
    {
      one: "1 Bus", manyPrompt: "3 ___", icon: "🚌", count: 3, answer: "Buses", distractors: ["Bus", "Buss"],
      hint: "Words ending in S add E-S when there are many!",
      rule: "Bus ends in S, so many are Buses! We add E-S!"
    },
    {
      one: "1 Box", manyPrompt: "4 ___", icon: "📦", count: 4, answer: "Boxes", distractors: ["Boxs", "Box"],
      hint: "Words ending in X add E-S for many!",
      rule: "Box ends in X, so we add E-S to make Boxes!"
    },
    {
      one: "1 Fox", manyPrompt: "2 ___", icon: "🦊", count: 2, answer: "Foxes", distractors: ["Foxs", "Fox"],
      hint: "Fox ends with X, so add E-S!",
      rule: "One fox, two foxes! Words ending in X take E-S!"
    },
    {
      one: "1 Watch", manyPrompt: "2 ___", icon: "⌚", count: 2, answer: "Watches", distractors: ["Watchs", "Watch"],
      hint: "Words ending in C-H add E-S for many!",
      rule: "Watch ends in C-H, so two of them are Watches!"
    },
    {
      one: "1 Brush", manyPrompt: "3 ___", icon: "🪥", count: 3, answer: "Brushes", distractors: ["Brushs", "Brush"],
      hint: "Words ending in S-H add E-S for many!",
      rule: "Brush ends in S-H, so three of them are Brushes!"
    },
    {
      one: "1 Mango", manyPrompt: "5 ___", icon: "🥭", count: 5, answer: "Mangoes", distractors: ["Mangoies", "Mango"],
      hint: "Mango adds E-S when there are many yummy mangoes!",
      rule: "One mango, five mangoes!"
    },
    {
      one: "1 Baby", manyPrompt: "2 ___", icon: "👶", count: 2, answer: "Babies", distractors: ["Babys", "Baby"],
      hint: "Drop the Y and add I-E-S for many babies!",
      rule: "One baby, two babies! Y changes to I-E-S!"
    },
    {
      one: "1 Cherry", manyPrompt: "4 ___", icon: "🍒", count: 4, answer: "Cherries", distractors: ["Cherrys", "Cherry"],
      hint: "Drop the Y in Cherry and add I-E-S!",
      rule: "One cherry, four cherries! Y changes to I-E-S!"
    },
    {
      one: "1 Leaf", manyPrompt: "4 ___", icon: "🍃", count: 4, answer: "Leaves", distractors: ["Leafs", "Leaf"],
      hint: "The F in Leaf changes to V-E-S for many!",
      rule: "One leaf, four leaves! F changes to V-E-S!"
    },
    {
      one: "1 Child", manyPrompt: "3 ___", icon: "🧒", count: 3, answer: "Children", distractors: ["Childs", "Child"],
      hint: "Special word! We don't say childs—we say...",
      rule: "One child, three children! That is a special plural word!"
    },
    {
      one: "1 Tooth", manyPrompt: "5 ___", icon: "🦷", count: 5, answer: "Teeth", distractors: ["Tooths", "Tooth"],
      hint: "Special word! Brush all your shiny...",
      rule: "One tooth, many teeth! O-O changes to E-E!"
    },
    {
      one: "1 Foot", manyPrompt: "2 ___", icon: "🦶", count: 2, answer: "Feet", distractors: ["Foots", "Foot"],
      hint: "Special word! We wear shoes on both our...",
      rule: "One foot, two feet! O-O changes to E-E!"
    },
    {
      one: "1 Mouse", manyPrompt: "3 ___", icon: "🐭", count: 3, answer: "Mice", distractors: ["Mouses", "Mouse"],
      hint: "Special word! Three tiny squeaky...",
      rule: "One mouse, three mice! What a fun special word!"
    },
    {
      one: "1 Fish", manyPrompt: "4 ___", icon: "🐠", count: 4, answer: "Fish", distractors: ["Fishs", "Fishies"],
      hint: "Trick question! Fish stays the exact same word for one or many!",
      rule: "One fish, four fish! Fish stays Fish even when there are many!"
    }
  ];

  const MANNERS_BANK = [
    {
      scene: "👵☀️",
      question: "You wake up and see Grandma in the morning! What is the sweetest way to greet her?",
      spokenQuestion: "You wake up and see Grandma in the morning! What is the sweetest way to greet her?",
      hint: "A big smile and a warm greeting make Grandma feel loved!",
      choices: [
        { text: "Smile & say 'Good morning, Grandma!'", emoji: "🌞", correct: true },
        { text: "Run past without saying anything", emoji: "🏃", correct: false },
        { text: "Wave quickly and walk away without a word", emoji: "👋", correct: false }
      ],
      praise: "Yes! Smiling and saying Good morning Grandma makes her whole day super happy!"
    },
    {
      scene: "🙏👴",
      question: "Grandpa's friend Uncle visits your house. How should you greet an elder guest?",
      spokenQuestion: "Grandpa's friend Uncle visits your house. How should you greet an elder guest?",
      hint: "Look at them warmly, smile, and say Namaste or Hello politely!",
      choices: [
        { text: "Say 'Namaste!' or 'Hello, Uncle!' with a smile", emoji: "🙏", correct: true },
        { text: "Hide behind the sofa and make robot beeps", emoji: "🤖", correct: false },
        { text: "Say 'Hi' without looking up from the TV", emoji: "📺", correct: false }
      ],
      praise: "Wonderful manners! Greeting elders with Namaste or Hello and a smile shows great respect!"
    },
    {
      scene: "🎁😊",
      question: "Auntie gives you a shiny new toy car! What magic words should you say?",
      spokenQuestion: "Auntie gives you a shiny new toy car! What magic words should you say?",
      hint: "Remember the magic words for showing gratitude!",
      choices: [
        { text: "'Thank you so much, Auntie!'", emoji: "💖", correct: true },
        { text: "Say 'Cool!' and start playing right away", emoji: "😎", correct: false },
        { text: "Grab it and run away silently", emoji: "💨", correct: false }
      ],
      praise: "Awesome! Saying Thank you makes people feel appreciated and kind!"
    },
    {
      scene: "🗣️👵",
      question: "Mom and Grandma are talking, and you really need to ask a question. What do you say?",
      spokenQuestion: "Mom and Grandma are talking, and you really need to ask a question. What do you say?",
      hint: "Don't shout over them—use a polite magic phrase first!",
      choices: [
        { text: "Wait a moment & say 'Excuse me, please!'", emoji: "🙋", correct: true },
        { text: "Shout as loud as a lion!", emoji: "🦁", correct: false },
        { text: "Tap Mom again and again until she stops", emoji: "👆", correct: false }
      ],
      praise: "Super polite! Waiting a moment and saying Excuse me shows respect when elders are talking!"
    },
    {
      scene: "🥛🍪",
      question: "You are thirsty and want Grandpa to pass you a glass of water. How do you ask?",
      spokenQuestion: "You are thirsty and want Grandpa to pass you a glass of water. How do you ask?",
      hint: "Use the magic word that starts with P!",
      choices: [
        { text: "'Grandpa, may I have water, please?'", emoji: "✨", correct: true },
        { text: "'Water! Give it to me NOW!'", emoji: "😠", correct: false },
        { text: "'Grandpa, give me water.'", emoji: "🥤", correct: false }
      ],
      praise: "Fantastic! Saying Please is a super power word that shows kindness!"
    },
    {
      scene: "💥🤝",
      question: "Oops! While running, you accidentally bump into your friend or elder. What should you do?",
      spokenQuestion: "Oops! While running, you accidentally bump into someone. What should you do?",
      hint: "Check on them and say the kind magic word!",
      choices: [
        { text: "Say 'I am sorry! Are you okay?'", emoji: "🩹", correct: true },
        { text: "Laugh and keep running", emoji: "😜", correct: false },
        { text: "Say 'Oops!' and keep running", emoji: "🏃", correct: false }
      ],
      praise: "Great heart! Saying I'm sorry and checking if someone is okay makes you a true hero!"
    },
    {
      scene: "💺👵",
      question: "All chairs are full and Grandma walks into the room. What is the respectful rule?",
      spokenQuestion: "All chairs are full and Grandma walks into the room. What is the respectful rule?",
      hint: "Think about how we take care of elders!",
      choices: [
        { text: "Stand up and offer Grandma your seat", emoji: "🪑", correct: true },
        { text: "Stretch your legs across two chairs", emoji: "🛋️", correct: false },
        { text: "Stay seated and say 'No chairs left!'", emoji: "🪑", correct: false }
      ],
      praise: "Gold star! Offering your seat to elders is a super caring and respectful habit!"
    },
    {
      scene: "🚦🛣️",
      question: "You want to cross the street with Dad. What is the golden road safety rule?",
      spokenQuestion: "You want to cross the street with Dad. What is the golden road safety rule?",
      hint: "Never run across! Hold a grown-up's hand and check the road!",
      choices: [
        { text: "Hold Dad's hand & look left, right, left!", emoji: "🤝", correct: true },
        { text: "Sprint across as fast as a cheetah!", emoji: "🐆", correct: false },
        { text: "Walk ahead on your own while Dad checks", emoji: "🚶", correct: false }
      ],
      praise: "Safety champion! Always hold a grown-up's hand and look both ways before crossing!"
    },
    {
      scene: "🚦🟢",
      question: "At a traffic signal, the car light turns RED. What does the RED light mean?",
      spokenQuestion: "At a traffic signal, the car light turns red. What does the red light mean?",
      hint: "Red means freeze! Green means go!",
      choices: [
        { text: "STOP and wait safely!", emoji: "🛑", correct: true },
        { text: "Drive super fast!", emoji: "🏎️", correct: false },
        { text: "Slow down a little and keep going", emoji: "🐢", correct: false }
      ],
      praise: "You got it! Red means STOP, Yellow means slow down, and Green means GO!"
    },
    {
      scene: "🧼🍽️",
      question: "Dinner is ready! What important healthy rule should you follow BEFORE eating?",
      spokenQuestion: "Dinner is ready! What important healthy rule should you follow before eating?",
      hint: "Bye-bye germs! Think about soap and water!",
      choices: [
        { text: "Wash hands nicely with soap & water!", emoji: "🧼", correct: true },
        { text: "Splash a little water for one second", emoji: "💧", correct: false },
        { text: "Jump straight onto the table!", emoji: "🤸", correct: false }
      ],
      praise: "Sparkly clean! Washing hands with soap before eating keeps germs away and keeps you strong!"
    },
    {
      scene: "🧸📦",
      question: "Playtime is finished and blocks are all over the floor. What is the tidy rule?",
      spokenQuestion: "Playtime is finished and blocks are all over the floor. What is the tidy rule?",
      hint: "Put everything back where it belongs so nobody trips!",
      choices: [
        { text: "Put the toys back neatly in their box", emoji: "🧺", correct: true },
        { text: "Kick them under the bed!", emoji: "🛏️", correct: false },
        { text: "Put away only your favourite toy", emoji: "🧸", correct: false }
      ],
      praise: "Super responsible! Putting toys away keeps your room neat and stops anyone from tripping!"
    },
    {
      scene: "🤧💪",
      question: "Achoo! You feel a big sneeze or cough coming. What is the polite rule?",
      spokenQuestion: "Achoo! You feel a big sneeze or cough coming. What is the polite rule?",
      hint: "Germs stick to open hands! A tissue or the inside of your elbow is best.",
      choices: [
        { text: "Cover with a tissue or your elbow!", emoji: "💪", correct: true },
        { text: "Sneeze onto the cookies!", emoji: "🍪", correct: false },
        { text: "Cover your mouth with your open hand", emoji: "✋", correct: false }
      ],
      praise: "Healthy superhero! Sneezing into your elbow or a tissue keeps everyone safe from germs!"
    },
    {
      scene: "📖👴",
      question: "Grandpa is telling you an exciting story from when he was young. What should you do?",
      spokenQuestion: "Grandpa is telling you an exciting story from when he was young. What should you do?",
      hint: "Use your listening ears and look at Grandpa!",
      choices: [
        { text: "Look at Grandpa and listen carefully", emoji: "👂", correct: true },
        { text: "Bang pots and pans loudly", emoji: "🥁", correct: false },
        { text: "Play on the tablet while he talks", emoji: "📱", correct: false }
      ],
      praise: "What a great listener! Listening when elders talk shows love and helps us learn wisdom!"
    },
    {
      scene: "👋👵",
      question: "Grandma and Grandpa are going home after visiting. How do you say goodbye?",
      spokenQuestion: "Grandma and Grandpa are going home after visiting. How do you say goodbye?",
      hint: "Wave warmly and wish them a safe trip!",
      choices: [
        { text: "Hug/wave & say 'Bye Grandma, see you soon!'", emoji: "🤗", correct: true },
        { text: "Hide in the closet", emoji: "🚪", correct: false },
        { text: "Say 'Bye' from the sofa without looking", emoji: "🛋️", correct: false }
      ],
      praise: "So sweet! Saying goodbye warmly makes elders excited to visit you again!"
    }
  ];

  const PLANETS_BANK = [
    {
      planetId: "saturn",
      question: "Which planet is famous for its giant, sparkly rings of ice and rock?",
      spokenQuestion: "Which planet is famous for its giant, sparkly rings of ice and rock?",
      hint: "Look at the picture! It wears a huge golden ring like a hula hoop!",
      choices: [
        { text: "Saturn", emoji: "🪐", correct: true },
        { text: "Mars", emoji: "🔴", correct: false },
        { text: "Mercury", emoji: "🪨", correct: false }
      ],
      praise: "Blast off! Saturn is famous for its amazing rings made of ice and space rocks!"
    },
    {
      planetId: "mars",
      question: "Which planet is nicknamed 'The Red Planet' because of its rusty red dust?",
      spokenQuestion: "Which planet is nicknamed The Red Planet because of its rusty red dust?",
      hint: "Think of the bright red planet right after Earth!",
      choices: [
        { text: "Mars", emoji: "🔴", correct: true },
        { text: "Neptune", emoji: "🔵", correct: false },
        { text: "Earth", emoji: "🌍", correct: false }
      ],
      praise: "Zoom! Mars is the Red Planet, and real robot rovers drive around on it!"
    },
    {
      planetId: "earth",
      question: "Which planet is OUR home, with blue oceans, green land, and air to breathe?",
      spokenQuestion: "Which planet is our home, with blue oceans, green land, and air to breathe?",
      hint: "It is the 3rd planet from the Sun and looks blue and green!",
      choices: [
        { text: "Earth", emoji: "🌍", correct: true },
        { text: "Jupiter", emoji: "🟠", correct: false },
        { text: "Venus", emoji: "🌟", correct: false }
      ],
      praise: "Hurray for Earth! Earth is the 3rd planet from the Sun and our wonderful home!"
    },
    {
      planetId: "jupiter",
      question: "Which is the BIGGEST planet in our entire Solar System?",
      spokenQuestion: "Which is the biggest planet in our entire Solar System?",
      hint: "It is a giant striped planet with a Great Red Spot!",
      choices: [
        { text: "Jupiter", emoji: "🟠", correct: true },
        { text: "Mercury", emoji: "🪨", correct: false },
        { text: "Mars", emoji: "🔴", correct: false }
      ],
      praise: "Super cosmic! Jupiter is the giant king of all planets!"
    },
    {
      planetId: "mercury",
      question: "Which planet is the CLOSEST to the Sun and the smallest planet?",
      spokenQuestion: "Which planet is the closest to the Sun and the smallest planet?",
      hint: "It's planet number 1, right next to the hot Sun!",
      choices: [
        { text: "Mercury", emoji: "🪨", correct: true },
        { text: "Neptune", emoji: "🔵", correct: false },
        { text: "Saturn", emoji: "🪐", correct: false }
      ],
      praise: "Rocket brain! Mercury is the smallest planet and zooms fastest right next to the Sun!"
    },
    {
      planetId: "sun",
      question: "What is at the center of our Solar System giving Earth light and warmth?",
      spokenQuestion: "What is at the center of our Solar System giving Earth light and warmth?",
      hint: "It shines brightly in the daytime sky—it's actually a giant star!",
      choices: [
        { text: "The Sun", emoji: "☀️", correct: true },
        { text: "The Moon", emoji: "🌕", correct: false },
        { text: "Jupiter", emoji: "🟠", correct: false }
      ],
      praise: "Brilliant! The Sun is a giant glowing star at the center of our Solar System!"
    },
    {
      planetId: "venus",
      question: "Which planet is the HOTTEST and brightest planet in our night sky?",
      spokenQuestion: "Which planet is the hottest and brightest planet in our night sky?",
      hint: "It's the 2nd planet from the Sun and has super thick golden clouds!",
      choices: [
        { text: "Venus", emoji: "🌟", correct: true },
        { text: "Uranus", emoji: "🧊", correct: false },
        { text: "Earth", emoji: "🌍", correct: false }
      ],
      praise: "Awesome! Venus's thick clouds trap heat, making it the hottest planet!"
    },
    {
      planetId: "neptune",
      question: "Which deep-blue, super windy planet is the FARTHEST planet from the Sun?",
      spokenQuestion: "Which deep blue, super windy planet is the farthest planet from the Sun?",
      hint: "It is planet number 8, way out in the cold dark space!",
      choices: [
        { text: "Neptune", emoji: "🔵", correct: true },
        { text: "Mercury", emoji: "🪨", correct: false },
        { text: "Venus", emoji: "🌟", correct: false }
      ],
      praise: "Out of this world! Neptune is the 8th and farthest planet from the Sun!"
    },
    {
      planetId: "uranus",
      question: "Which icy blue-green planet spins sideways like a rolling ball?",
      spokenQuestion: "Which icy blue green planet spins sideways like a rolling ball?",
      hint: "Its tilt makes it look like it's rolling on its side!",
      choices: [
        { text: "Uranus", emoji: "🧊", correct: true },
        { text: "Mars", emoji: "🔴", correct: false },
        { text: "Mercury", emoji: "🪨", correct: false }
      ],
      praise: "Whoa, yes! Uranus is tilted sideways so it rolls around the Sun!"
    },
    {
      planetId: "earth",
      question: "How many planets orbit around our Sun in the Solar System?",
      spokenQuestion: "How many planets orbit around our Sun in the Solar System?",
      hint: "Count them: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune!",
      choices: [
        { text: "8 Planets", emoji: "🪐", correct: true },
        { text: "2 Planets", emoji: "✌️", correct: false },
        { text: "100 Planets", emoji: "💯", correct: false }
      ],
      praise: "Spot on! There are 8 awesome planets orbiting around the Sun!"
    },
    {
      planetId: "moon",
      question: "How many Moons orbit around planet Earth?",
      spokenQuestion: "How many moons orbit around planet Earth?",
      hint: "Look up at night—you only ever see this number of moons!",
      choices: [
        { text: "1 Moon", emoji: "🌕", correct: true },
        { text: "5 Moons", emoji: "🖐️", correct: false },
        { text: "Zero Moons", emoji: "0️⃣", correct: false }
      ],
      praise: "Yes! Earth has 1 special Moon that travels with us through space!"
    },
    {
      planetId: "earth",
      question: "What causes Day and Night here on Earth?",
      spokenQuestion: "What causes day and night here on Earth?",
      hint: "When our side of Earth faces the Sun, it's daytime! What is Earth doing?",
      choices: [
        { text: "Earth spins round and round!", emoji: "🔄", correct: true },
        { text: "Someone turns off a giant lamp", emoji: "💡", correct: false },
        { text: "The Sun goes to sleep in a bed", emoji: "🛏️", correct: false }
      ],
      praise: "Genius astronaut! Earth spins like a top—the side facing the Sun has Day, and the away side has Night!"
    }
  ];

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function makeNumericChoices(answer, minVal = 0, maxVal = 20) {
    const set = new Set([answer]);
    const offsets = [-3, -2, -1, 1, 2, 3, 4];
    while (set.size < 3) {
      const off = offsets[randInt(0, offsets.length - 1)];
      const cand = answer + off;
      if (cand >= minVal && cand <= maxVal && cand !== answer) {
        set.add(cand);
      }
    }
    return shuffle(Array.from(set)).map((val) => ({
      text: String(val),
      emoji: "🔢",
      correct: val === answer
    }));
  }

  function renderIconRows(icon, count) {
    // Keep visual dots/icons neat even up to 20!
    return Array.from({ length: count }, () => `<span>${icon}</span>`).join("");
  }

  function generateMathQuestion(difficulty) {
    const q = generateMathQuestionRaw(difficulty);
    q.id = `math_${q.question}_${q.answerText}`;
    q.difficulty = q.pill.includes("Missing") ? "hard" : "easy";
    return q;
  }

  function generateMathQuestionRaw(difficulty) {
    const isStarter = difficulty === "starter";
    const maxTotal = isStarter ? 12 : 20;
    const icons = ["🍎", "⭐", "🚀", "🏀", "🦖", "🍓"];
    const icon = icons[randInt(0, icons.length - 1)];
    const typeRoll = randInt(1, 7);

    if (typeRoll === 1) {
      // Addition up to 20
      const a = randInt(2, isStarter ? 7 : 12);
      const b = randInt(1, Math.max(2, maxTotal - a));
      const ans = a + b;
      return {
        category: "math",
        pill: "➕ Math Addition (Up to 20)",
        question: `${a} + ${b} = ?`,
        spokenQuestion: `Let's add! ${a} plus ${b} equals how many?`,
        visualHtml: `<span class="math-group">${renderIconRows(icon, a)}</span> <span class="math-op">+</span> <span class="math-group">${renderIconRows(icon, b)}</span> <span class="math-op">= ?</span>`,
        hint: `Start at ${a} in your head, and count up ${b} more!`,
        answerText: String(ans),
        explainAnswer: `${a} plus ${b} equals ${ans}! Counting up ${b} from ${a} lands on ${ans}.`,
        choices: makeNumericChoices(ans, 1, maxTotal + 2),
        praise: `Super math! ${a} plus ${b} equals ${ans}!`
      };
    }

    if (typeRoll === 2) {
      // Subtraction up to 20
      const a = randInt(isStarter ? 4 : 8, maxTotal);
      const b = randInt(1, Math.min(a - 1, isStarter ? 6 : 10));
      const ans = a - b;
      return {
        category: "math",
        pill: "➖ Math Subtraction (Up to 20)",
        question: `${a} - ${b} = ?`,
        spokenQuestion: `You have ${a} and take away ${b}. What is ${a} minus ${b}?`,
        visualHtml: `<span class="math-group">${renderIconRows(icon, ans)}<span class="math-crossed">${renderIconRows(icon, b)}</span></span>`,
        hint: `Count backwards ${b} steps from ${a}, or count the bright icons not crossed out!`,
        answerText: String(ans),
        explainAnswer: `${a} minus ${b} equals ${ans}! Take away ${b} from ${a} and ${ans} are left.`,
        choices: makeNumericChoices(ans, 0, maxTotal),
        praise: `Awesome! ${a} minus ${b} leaves ${ans}!`
      };
    }

    if (typeRoll === 3 || typeRoll === 4) {
      // MISSING NUMBER IN ADDITION: e.g. 5 + ❓ = 12  OR  ❓ + 6 = 14
      const total = randInt(isStarter ? 5 : 8, maxTotal);
      const known = randInt(1, total - 1);
      const missing = total - known;
      const missingFirst = Math.random() < 0.5;
      const eq = missingFirst ? `❓ + ${known} = ${total}` : `${known} + ❓ = ${total}`;
      const spoken = missingFirst
        ? `Missing number challenge! What number plus ${known} equals ${total}?`
        : `Missing number challenge! ${known} plus what number equals ${total}?`;

      return {
        category: "math",
        pill: "🧩 Missing Number Addition!",
        question: eq,
        spokenQuestion: spoken,
        visualHtml: `
          <div style="display:flex;flex-direction:column;gap:6px;width:100%;">
            <div style="font-size:1.05rem;color:#0369a1;">We have <strong>${known}</strong> and want <strong>${total}</strong> in all!</div>
            <div class="math-group">${renderIconRows(icon, known)} <span class="math-op">+</span> <span style="border:2px dashed #f97316;padding:2px 10px;border-radius:10px;color:#ea580c;">❓ more</span> <span class="math-op">= ${total}</span></div>
          </div>
        `,
        hint: `Start at ${known}, and count on your fingers until you reach ${total}! How many fingers did you hold up?`,
        answerText: String(missing),
        explainAnswer: `From ${known} to ${total} is ${missing} steps! Because ${known} plus ${missing} equals ${total}.`,
        choices: makeNumericChoices(missing, 1, maxTotal),
        praise: `Genius! ${missingFirst ? `${missing} plus ${known}` : `${known} plus ${missing}`} equals ${total}!`
      };
    }

    if (typeRoll === 5) {
      // MISSING NUMBER IN SUBTRACTION: e.g. 14 - ❓ = 8  OR  ❓ - 4 = 9
      const askMiddle = Math.random() < 0.7;
      if (askMiddle) {
        const start = randInt(isStarter ? 6 : 9, maxTotal);
        const left = randInt(1, start - 2);
        const taken = start - left;
        return {
          category: "math",
          pill: "🧩 Missing Number Subtraction!",
          question: `${start} - ❓ = ${left}`,
          spokenQuestion: `Missing number subtraction! ${start} minus what number leaves ${left}?`,
          visualHtml: `
            <div style="display:flex;flex-direction:column;gap:6px;width:100%;">
              <div style="font-size:1.05rem;color:#0369a1;">You started with <strong>${start}</strong> and <strong>${left}</strong> are left! How many were taken away?</div>
              <div class="math-group">${renderIconRows(icon, start)} <span class="math-op">➡ ${left} left</span></div>
            </div>
          `,
          hint: `Count from ${left} up to ${start}, or count back from ${start} down to ${left}!`,
          answerText: String(taken),
          explainAnswer: `${start} minus ${taken} equals ${left}! Taking away ${taken} leaves ${left}.`,
          choices: makeNumericChoices(taken, 1, maxTotal),
          praise: `Smart racer! ${start} minus ${taken} equals ${left}!`
        };
      } else {
        const taken = randInt(2, isStarter ? 5 : 8);
        const left = randInt(2, maxTotal - taken);
        const start = taken + left;
        return {
          category: "math",
          pill: "🧩 Missing Start Number!",
          question: `❓ - ${taken} = ${left}`,
          spokenQuestion: `Missing number! What number minus ${taken} equals ${left}?`,
          visualHtml: `
            <div style="display:flex;flex-direction:column;gap:6px;width:100%;">
              <div style="font-size:1.05rem;color:#0369a1;">After taking away <strong>${taken}</strong>, we have <strong>${left}</strong> left! Add them together to find the start!</div>
              <div class="math-group"><span style="color:#ea580c;">❓</span> <span class="math-op">- ${taken} =</span> ${renderIconRows(icon, left)}</div>
            </div>
          `,
          hint: `Put the ${taken} taken away back together with the ${left} left! Add ${taken} plus ${left}!`,
          answerText: String(start),
          explainAnswer: `${start} minus ${taken} equals ${left}! Because ${taken} plus ${left} is ${start}.`,
          choices: makeNumericChoices(start, 2, maxTotal + 2),
          praise: `Bravo! ${start} minus ${taken} equals ${left}!`
        };
      }
    }

    if (typeRoll === 6) {
      // Skip Counting / Sequence up to 20
      const step = isStarter ? 1 : (Math.random() < 0.55 ? 2 : 1);
      const maxStart = maxTotal - step * 3;
      const start = randInt(1, Math.max(2, maxStart));
      const seq = [start, start + step, start + step * 2, start + step * 3];
      const missingIdx = randInt(1, 2);
      const ans = seq[missingIdx];
      const display = seq.map((n, i) => (i === missingIdx ? "❓" : n)).join("  ,  ");
      return {
        category: "math",
        pill: "🔢 Number Pattern (Up to 20)",
        question: "Find the missing number in the pattern!",
        spokenQuestion: "Look at the number pattern and find the missing number!",
        visualHtml: `<span class="math-group" style="font-size:1.9rem;">${display}</span>`,
        hint: step === 1 ? "Each number goes up by 1!" : "We are skip-counting by 2s! Add 2 each step!",
        answerText: String(ans),
        explainAnswer: `The missing number is ${ans}, because we count up by ${step} each time!`,
        choices: makeNumericChoices(ans, 1, maxTotal + 2),
        praise: `Pattern master! The missing number was ${ans}!`
      };
    }

    // Biggest / Smallest up to 20
    const a = randInt(2, maxTotal);
    let b = randInt(2, maxTotal);
    while (b === a) b = randInt(2, maxTotal);
    let c = randInt(1, maxTotal);
    while (c === a || c === b) c = randInt(1, maxTotal);
    const askBigger = Math.random() < 0.55;
    const target = askBigger ? Math.max(a, b, c) : Math.min(a, b, c);
    const word = askBigger ? "BIGGEST" : "SMALLEST";
    const nums = shuffle([a, b, c]);
    return {
      category: "math",
      pill: "⚖️ Number Champion (Up to 20)",
      question: `Which number is the ${word}?`,
      spokenQuestion: `Which number is the ${word.toLowerCase()}: ${nums[0]}, ${nums[1]}, or ${nums[2]}?`,
      visualHtml: `<span class="math-group" style="font-size:2rem;letter-spacing:4px;">${nums.join("  •  ")}</span>`,
      hint: askBigger ? "The biggest number comes LAST when you count to 20!" : "The smallest number comes FIRST when you count from 1!",
      answerText: String(target),
      explainAnswer: `${target} is the ${word.toLowerCase()} number among ${nums.join(", ")}!`,
      choices: nums.map((n) => ({
        text: String(n),
        emoji: "🔢",
        correct: n === target
      })),
      praise: `Yes! ${target} is the ${word.toLowerCase()} number!`
    };
  }

  function formatEnglishQuestion(item) {
    const manyIcons = item.icon.repeat(item.count);
    const allChoices = shuffle([
      { text: item.answer, emoji: item.icon, correct: true },
      { text: item.distractors[0], emoji: "📝", correct: false },
      { text: item.distractors[1], emoji: "🔤", correct: false }
    ]);
    return {
      id: item.id,
      difficulty: item.hard ? "hard" : "easy",
      category: "english",
      pill: "📚 English: One & Many",
      question: `${item.one}  ➡  ${item.manyPrompt}`,
      spokenQuestion: `One and many! ${item.one}, and when there are ${item.count}, which word is right?`,
      visualHtml: `
        <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;justify-content:center;">
          <span class="math-group">${item.icon} <small style="font-size:1rem;">(${item.one})</small></span>
          <span class="math-op">➡</span>
          <span class="math-group">${manyIcons} <small style="font-size:1rem;">(${item.manyPrompt})</small></span>
        </div>
      `,
      hint: item.hint,
      answerText: item.answer,
      explainAnswer: item.rule,
      choices: allChoices,
      praise: item.rule
    };
  }

  function formatMannersQuestion(item) {
    const right = item.choices.find((c) => c.correct);
    return {
      id: item.id,
      category: "manners",
      pill: "🙏 Kindness & Rules Gate",
      question: item.question,
      spokenQuestion: item.spokenQuestion,
      visualHtml: `<span class="math-group" style="font-size:2.4rem;">${item.scene}</span>`,
      hint: item.hint,
      answerText: right ? right.text : "",
      explainAnswer: item.praise,
      choices: shuffle(item.choices),
      praise: item.praise
    };
  }

  function formatPlanetQuestion(item, difficulty) {
    const obj = SOLAR_OBJECTS.find((p) => p.id === item.planetId) || SOLAR_OBJECTS[0];
    const right = item.choices.find((c) => c.correct);
    // Only Starter riders get the picture clue; older riders see a mystery card so the picture can't give the answer away
    const visual = difficulty === "starter"
      ? `<div style="display:flex;align-items:center;gap:14px;">${obj.svg}<span style="font-size:1.1rem;color:#1e3a8a;">Picture Clue!</span></div>`
      : `<div class="mystery-space-card"><span>🔭</span><span>Mystery Space Object</span><span>❓</span></div>`;
    return {
      id: item.id,
      category: "planets",
      pill: "🪐 Solar System Gate",
      question: item.question,
      spokenQuestion: item.spokenQuestion,
      visualHtml: visual,
      hint: item.hint,
      answerText: right ? right.text : "",
      explainAnswer: item.praise,
      choices: shuffle(item.choices),
      praise: item.praise
    };
  }

  // Tag bank items with stable ids (and English difficulty: -ies / -ves / special plurals are "hard")
  ENGLISH_ONE_MANY_BANK.forEach((w, i) => { w.id = `eng_${w.answer.toLowerCase()}`; w.hard = i >= 14; });
  MANNERS_BANK.forEach((m, i) => { m.id = `manners_${i}`; });
  PLANETS_BANK.forEach((p, i) => { p.id = `planets_${i}`; });

  function pickExcluding(bank, excludeId) {
    const pool = bank.filter((b) => b.id !== excludeId);
    return pool[randInt(0, pool.length - 1)];
  }

  // One fresh question of a subject, never the one with excludeId (used for "try a fresh puzzle")
  function generateSingleQuestion(subject, difficulty, excludeId) {
    if (subject === "math") {
      let q = generateMathQuestion(difficulty);
      for (let tries = 0; tries < 6 && q.id === excludeId; tries++) q = generateMathQuestion(difficulty);
      return q;
    }
    if (subject === "english") return formatEnglishQuestion(pickExcluding(ENGLISH_ONE_MANY_BANK, excludeId));
    if (subject === "manners") return formatMannersQuestion(pickExcluding(MANNERS_BANK, excludeId));
    return formatPlanetQuestion(pickExcluding(PLANETS_BANK, excludeId), difficulty);
  }

  // All bank questions of a subject, formatted (deck builder picks from these)
  function allBankQuestions(subject, difficulty) {
    if (subject === "english") return ENGLISH_ONE_MANY_BANK.map(formatEnglishQuestion);
    if (subject === "manners") return MANNERS_BANK.map(formatMannersQuestion);
    if (subject === "planets") return PLANETS_BANK.map((p) => formatPlanetQuestion(p, difficulty));
    return [];
  }

  const MATH_TRICKS = [
    {
      title: "Missing Number Add Trick!",
      emoji: "🧩",
      tagline: "Find the hidden number!",
      fact: "For 5 plus question mark equals 9, put 5 in your head and count up until 9: 6, 7, 8, 9! That is 4 steps, so the missing number is 4!"
    },
    {
      title: "Missing Subtraction Trick!",
      emoji: "➖",
      tagline: "How many flew away?",
      fact: "For 10 minus question mark equals 6, start at 6 and count up to 10: 7, 8, 9, 10! That means 4 flew away!"
    },
    {
      title: "One & Many (-s and -es)!",
      emoji: "📚",
      tagline: "Singular & Plural magic!",
      fact: "For most words like cat or star, just add S for many: cats, stars! If a word ends in S, X, C-H, or S-H like box or bus, add E-S: boxes, buses!"
    },
    {
      title: "Ten Friends up to 20!",
      emoji: "🔟",
      tagline: "Pairs that make 10 & 20!",
      fact: "Remember Ten Friends: 6 plus 4 is 10, 7 plus 3 is 10, 8 plus 2 is 10! And 10 plus 10 equals 20!"
    }
  ];

  window.BRP.Curriculum = {
    SOLAR_OBJECTS,
    ENGLISH_ONE_MANY_BANK,
    MANNERS_BANK,
    PLANETS_BANK,
    MATH_TRICKS,
    generateMathQuestion,
    generateSingleQuestion,
    allBankQuestions
  };
})();
