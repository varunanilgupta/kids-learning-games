(function (global) {
  "use strict";

  const WORLDS = {
    nature: { label: "🦁 Nature & Animals", badge: "Nature" },
    space: { label: "🚀 Space & Earth", badge: "Space" },
    logic: { label: "🧩 Logic Lab", badge: "Logic" },
    science: { label: "🔬 Everyday Science", badge: "Science" }
  };

  const PUZZLES = [
    // ========================
    // CATCHER ARCADE
    // ========================
    {
      id: "cat_space_planets",
      world: "space",
      type: "catcher",
      difficulty: "hard",
      title: "Catcher Arcade: Planets",
      prompt: "Move the basket to catch the 3 real PLANETS! Dodge things that are not planets.",
      needCount: 3,
      targets: [
        { art: "🔴", label: "Mars" },
        { art: "🪐", label: "Saturn" },
        { art: "🔵", label: "Neptune" }
      ],
      distractors: [
        { art: "🌙", label: "The Moon", why: "The Moon orbits Earth—it's a natural satellite, not a planet!" },
        { art: "☀️", label: "The Sun", why: "The Sun is a giant glowing star, not a planet!" },
        { art: "☄️", label: "Comet", why: "A comet is an icy space snowball, not a planet!" }
      ],
      hint: "Remember: The Sun is a star and our Moon orbits Earth. Look for Mars, Saturn, and Neptune!",
      fact: "Our solar system has 8 planets—including Earth, Mars, Saturn, and Neptune!",
      takeaway: "Caught real planets vs. stars and moons"
    },
    {
      id: "cat_logic_evens",
      world: "logic",
      type: "catcher",
      difficulty: "hard",
      title: "Catcher Arcade: Even Numbers",
      prompt: "Catch the 3 EVEN numbers! (Even numbers end in 0, 2, 4, 6, or 8.)",
      needCount: 3,
      targets: [
        { art: "4️⃣", label: "4" },
        { art: "8️⃣", label: "8" },
        { art: "🔢", label: "12" }
      ],
      distractors: [
        { art: "3️⃣", label: "3", why: "3 is an ODD number—one is left over when pairing!" },
        { art: "7️⃣", label: "7", why: "7 is an ODD number!" },
        { art: "🔢", label: "11", why: "11 ends in 1, so it is an ODD number!" }
      ],
      hint: "Even numbers can be split into two equal teams: 4, 8, and 12!",
      fact: "Even numbers always end in 0, 2, 4, 6, or 8 and share fairly in twos!",
      takeaway: "Caught even numbers in Catcher Arcade"
    },
    {
      id: "cat_logic_math10",
      world: "logic",
      type: "catcher",
      difficulty: "hard",
      title: "Catcher Arcade: Make 10!",
      prompt: "Catch the 3 number pairs that add up to 10!",
      needCount: 3,
      targets: [
        { art: "➕", label: "5 + 5" },
        { art: "➕", label: "7 + 3" },
        { art: "➕", label: "8 + 2" }
      ],
      distractors: [
        { art: "➕", label: "4 + 4", why: "4 + 4 equals 8, not 10!" },
        { art: "➕", label: "6 + 2", why: "6 + 2 equals 8, close!" },
        { art: "➕", label: "9 + 3", why: "9 + 3 equals 12—too big!" }
      ],
      hint: "Use your 10 fingers to check each sum before catching!",
      fact: "Number bonds to 10 (5+5, 7+3, 8+2) help you do mental math super fast!",
      takeaway: "Practiced number bonds making 10"
    },
    {
      id: "cat_nat_eggs",
      world: "nature",
      type: "catcher",
      difficulty: "hard",
      title: "Catcher Arcade: Egg Layers",
      prompt: "Catch 3 animals that hatch from EGGS!",
      needCount: 3,
      targets: [
        { art: "🐢", label: "Turtle" },
        { art: "🐧", label: "Penguin" },
        { art: "🐸", label: "Frog" }
      ],
      distractors: [
        { art: "🐶", label: "Puppy", why: "Dogs are mammals—babies are born live, not from eggs!" },
        { art: "🐋", label: "Whale", why: "Whales are ocean mammals that give live birth!" },
        { art: "🦁", label: "Lion", why: "Lion cubs are born live and drink milk!" }
      ],
      hint: "Reptiles, birds, and amphibians lay eggs; furry mammals and whales have live babies!",
      fact: "Turtles, birds, frogs, and most fish hatch from eggs!",
      takeaway: "Distinguished egg-laying animals from mammals"
    },
    {
      id: "cat_sci_magnets",
      world: "science",
      type: "catcher",
      difficulty: "easy",
      title: "Catcher Arcade: Magnet Pull",
      prompt: "Catch 3 metal objects that stick to a MAGNET!",
      needCount: 3,
      targets: [
        { art: "📎", label: "Paperclip" },
        { art: "🔩", label: "Iron Bolt" },
        { art: "🔑", label: "Steel Key" }
      ],
      distractors: [
        { art: "🍎", label: "Apple", why: "Fruit has no iron or steel—magnets won't pull it!" },
        { art: "🧦", label: "Wool Sock", why: "Fabric is not magnetic!" },
        { art: "🍁", label: "Leaf", why: "Leaves don't stick to magnets!" }
      ],
      hint: "Look for shiny steel or iron hardware!",
      fact: "Magnets attract metals containing iron, steel, nickel, or cobalt!",
      takeaway: "Caught magnetic metals in the science sky"
    },
    {
      id: "cat_nat_nocturnal",
      world: "nature",
      type: "catcher",
      difficulty: "hard",
      title: "Catcher Arcade: Night Crew",
      prompt: "Catch 3 NOCTURNAL creatures that wake up at night!",
      needCount: 3,
      targets: [
        { art: "🦉", label: "Owl" },
        { art: "🦇", label: "Bat" },
        { art: "🪲", label: "Firefly" }
      ],
      distractors: [
        { art: "🐓", label: "Rooster", why: "Roosters crow at sunrise and sleep at night!" },
        { art: "🦋", label: "Butterfly", why: "Butterflies love warm daytime sunshine!" },
        { art: "🐝", label: "Honeybee", why: "Honeybees head back to their hive before dark!" }
      ],
      hint: "Who hunts by moonlight or glows in the dark?",
      fact: "Bats use sound echoes (echolocation) to fly and catch bugs in the dark!",
      takeaway: "Caught nocturnal night animals"
    },
    {
      id: "cat_sci_healthy",
      world: "science",
      type: "catcher",
      difficulty: "easy",
      title: "Catcher Arcade: Brain Fuel",
      prompt: "Catch 3 HEALTHY foods packed with vitamins!",
      needCount: 3,
      targets: [
        { art: "🥦", label: "Broccoli" },
        { art: "🍎", label: "Apple" },
        { art: "🥕", label: "Carrot" }
      ],
      distractors: [
        { art: "🍭", label: "Lollipop", why: "Candy is a sometimes-treat with lots of sugar!" },
        { art: "🥤", label: "Fizzy Soda", why: "Water or milk hydrates your body much better than soda!" },
        { art: "🍩", label: "Donut", why: "Donuts are sugary treats—catch fresh fruits and veggies!" }
      ],
      hint: "Look for colourful fruits and crunchy vegetables!",
      fact: "Eating a rainbow of fruits and veggies gives your eyes, muscles, and brain power!",
      takeaway: "Caught vitamin-rich healthy foods"
    },
    {
      id: "cat_logic_shapes4",
      world: "logic",
      type: "catcher",
      difficulty: "hard",
      title: "Catcher Arcade: 4-Sided Shapes",
      prompt: "Catch the 3 shapes that have EXACTLY 4 straight sides!",
      needCount: 3,
      targets: [
        { art: "🟦", label: "Square" },
        { art: "▬", label: "Rectangle" },
        { art: "🔶", label: "Diamond" }
      ],
      distractors: [
        { art: "🔺", label: "Triangle", why: "Tri means 3—a triangle has only 3 sides!" },
        { art: "⚫", label: "Circle", why: "A circle is round with 0 straight sides!" },
        { art: "⭐", label: "Star", why: "A 5-point star has 10 outer edges!" }
      ],
      hint: "Count the corners! Four corners and four straight sides = quadrilateral.",
      fact: "Any flat shape with 4 straight sides (like squares and rectangles) is called a quadrilateral!",
      takeaway: "Identified 4-sided quadrilaterals"
    },

    // ========================
    // READ OUT LOUD & MATCH (NEW!)
    // ========================
    {
      id: "read_1",
      world: "nature",
      type: "read_aloud",
      difficulty: "easy",
      title: "Read Out Loud Riddle",
      prompt: "Read the clue sentence out loud, then pick the matching animal!",
      readSentence: "I have four legs, a wagging tail, and I bark hello. Who am I?",
      options: [
        { art: "🐶", label: "Dog" },
        { art: "🐟", label: "Fish" },
        { art: "🐸", label: "Frog" },
        { art: "🦉", label: "Owl" }
      ],
      answerIndex: 0,
      hint: "Look for the clue words: 'wagging tail' and 'bark'!",
      fact: "Dogs use their tails and barks to show feelings like excitement and warning!",
      takeaway: "Read a clue out loud and solved it"
    },
    {
      id: "read_2",
      world: "space",
      type: "read_aloud",
      difficulty: "easy",
      title: "Read Out Loud Riddle",
      prompt: "Read the sky clue out loud, then tap what it describes!",
      readSentence: "I glow in the night sky, change shape each week, and circle Earth.",
      options: [
        { art: "☀️", label: "The Sun" },
        { art: "🌙", label: "The Moon" },
        { art: "🌈", label: "Rainbow" },
        { art: "☁️", label: "Cloud" }
      ],
      answerIndex: 1,
      hint: "Which one appears at night and looks like a crescent, half, or full circle?",
      fact: "The Moon doesn't make its own light—it reflects sunlight like a giant mirror!",
      takeaway: "Read a space riddle out loud"
    },
    {
      id: "read_3",
      world: "nature",
      type: "read_aloud",
      difficulty: "hard",
      title: "Read Out Loud Riddle",
      prompt: "Read this tricky transformation clue out loud, then choose the answer!",
      readSentence: "I munch green leaves as a caterpillar, nap in a shell, and fly with bright wings.",
      options: [
        { art: "🐝", label: "Bee" },
        { art: "🦋", label: "Butterfly" },
        { art: "🐞", label: "Ladybug" },
        { art: "🕷️", label: "Spider" }
      ],
      answerIndex: 1,
      hint: "Caterpillars turn into butterflies inside a chrysalis!",
      fact: "Butterflies taste sweet flower nectar using tiny sensors on their feet!",
      takeaway: "Read and decoded a multi-clue nature riddle"
    },
    {
      id: "read_4",
      world: "science",
      type: "read_aloud",
      difficulty: "hard",
      title: "Read Out Loud Riddle",
      prompt: "Read this science mystery out loud, then pick the right object!",
      readSentence: "I am solid and freezing cold, and I melt into water when the sun warms me.",
      options: [
        { art: "🪨", label: "Pebble" },
        { art: "🧊", label: "Ice Cube" },
        { art: "🔥", label: "Campfire" },
        { art: "🪵", label: "Wood Log" }
      ],
      answerIndex: 1,
      hint: "What solid thing turns into liquid water when heated?",
      fact: "Water freezes into solid ice at 0 degrees Celsius (32 degrees Fahrenheit)!",
      takeaway: "Read a states-of-matter riddle out loud"
    },
    {
      id: "read_5",
      world: "science",
      type: "read_aloud",
      difficulty: "hard",
      title: "Read Out Loud Riddle",
      prompt: "Read this body clue out loud, then tap the organ!",
      readSentence: "I beat lub-dub inside your chest to pump blood from your head to your toes.",
      options: [
        { art: "🧠", label: "Brain" },
        { art: "❤️", label: "Heart" },
        { art: "🦷", label: "Teeth" },
        { art: "👃", label: "Nose" }
      ],
      answerIndex: 1,
      hint: "Listen to the sound clue: 'lub-dub inside your chest'!",
      fact: "Your heart beats faster when you jump or run because your muscles need extra oxygen!",
      takeaway: "Read and solved a human body riddle"
    },
    {
      id: "read_6",
      world: "logic",
      type: "read_aloud",
      difficulty: "hard",
      title: "Read Out Loud Riddle",
      prompt: "Read every word out loud carefully and solve the riddle!",
      readSentence: "I have no wings, yet I soar high in the wind while you hold my string.",
      options: [
        { art: "🪁", label: "Kite" },
        { art: "✈️", label: "Airplane" },
        { art: "🎈", label: "Balloon" },
        { art: "🦅", label: "Eagle" }
      ],
      answerIndex: 0,
      hint: "Airplanes and eagles have wings—what flies on a string in the wind?",
      fact: "Kites fly because moving air pushes upward underneath their angled sail!",
      takeaway: "Solved a poetic logic riddle by reading carefully"
    },

    // ========================
    // LOGIC LAB (Easy + Hard)
    // ========================
    {
      id: "log_pat_1",
      world: "logic",
      type: "pattern",
      difficulty: "easy",
      title: "Pattern Detective",
      prompt: "Look at the sky pattern! What comes next?",
      sequence: ["🌞", "🌙", "⭐", "🌞", "🌙", "?"],
      options: [
        { art: "⭐", label: "Star" },
        { art: "🌞", label: "Sun" },
        { art: "☁️", label: "Cloud" },
        { art: "🌙", label: "Moon" }
      ],
      answerIndex: 0,
      hint: "Say the pattern out loud: Sun, Moon, Star... Sun, Moon, ___!",
      fact: "Repeating patterns follow a rule! Here the 3-step rule is Sun, Moon, Star.",
      takeaway: "Spotted 3-step repeating patterns"
    },
    {
      id: "log_pat_2",
      world: "logic",
      type: "pattern",
      difficulty: "easy",
      title: "Number Hop",
      prompt: "The frog is skip-counting by 2s! Which lily pad comes next?",
      sequence: ["2", "4", "6", "8", "?"],
      isTextPattern: true,
      options: [
        { art: "9️⃣", label: "9" },
        { art: "🔟", label: "10" },
        { art: "7️⃣", label: "7" },
        { art: "1️⃣2️⃣", label: "12" }
      ],
      answerIndex: 1,
      hint: "Count by 2s! Start at 8 and jump 2 steps forward: 8... 9... ?",
      fact: "Counting by 2s (2, 4, 6, 8, 10) gives you even numbers!",
      takeaway: "Skip-counted by 2s to find the next number"
    },
    {
      id: "log_pat_3",
      world: "logic",
      type: "pattern",
      difficulty: "easy",
      title: "Growing Pattern",
      prompt: "Each box adds ONE more apple. What belongs in the last box?",
      sequence: ["🍎", "🍎🍎", "🍎🍎🍎", "?"],
      isTextPattern: true,
      options: [
        { art: "🍎🍎", label: "2 Apples" },
        { art: "🍎🍎🍎🍎", label: "4 Apples" },
        { art: "🍌🍌🍌🍌", label: "4 Bananas" },
        { art: "🍎", label: "1 Apple" }
      ],
      answerIndex: 1,
      hint: "Count the apples: 1, then 2, then 3... what is 1 more than 3?",
      fact: "Growing patterns get bigger by the same rule every step!",
      takeaway: "Solved a growing +1 pattern"
    },
    {
      id: "log_pat_4",
      world: "logic",
      type: "pattern",
      difficulty: "hard",
      title: "Shape Rhythm",
      prompt: "Crack the secret code! Which circle belongs in the missing spot?",
      sequence: ["🔴", "🔵", "🔴", "🔴", "🔵", "🔴", "🔴", "?"],
      options: [
        { art: "🔴", label: "Red Circle" },
        { art: "🟢", label: "Green Circle" },
        { art: "🔵", label: "Blue Circle" },
        { art: "🟡", label: "Yellow Circle" }
      ],
      answerIndex: 2,
      hint: "Group them in 3s: [Red, Blue, Red] [Red, Blue, Red] [Red, ___]!",
      fact: "Grouping repeating patterns into chunks makes tricky codes easy to crack!",
      takeaway: "Decoded an A-B-A shape rhythm"
    },
    {
      id: "log_pat_5_hard",
      world: "logic",
      type: "pattern",
      difficulty: "hard",
      title: "Rocket Countdown",
      prompt: "Tricky backwards pattern! What number comes next in the countdown?",
      sequence: ["20", "18", "16", "14", "?"],
      isTextPattern: true,
      options: [
        { art: "🔢", label: "15" },
        { art: "🔢", label: "12" },
        { art: "🔢", label: "10" },
        { art: "🔢", label: "13" }
      ],
      answerIndex: 1,
      hint: "Notice the numbers are shrinking by 2 each step! Take 2 away from 14.",
      fact: "Subtracting 2 each time (20, 18, 16, 14, 12) is backwards skip-counting!",
      takeaway: "Solved a backwards -2 number pattern"
    },
    {
      id: "log_pat_6_hard",
      world: "logic",
      type: "pattern",
      difficulty: "hard",
      title: "High-Five Jumps",
      prompt: "Skip-count by 5s to reach the star! What replaces the question mark?",
      sequence: ["10", "15", "20", "?", "30"],
      isTextPattern: true,
      options: [
        { art: "🔢", label: "22" },
        { art: "🔢", label: "24" },
        { art: "🔢", label: "25" },
        { art: "🔢", label: "28" }
      ],
      answerIndex: 2,
      hint: "Count by 5s: 5, 10, 15, 20, ___, 30!",
      fact: "Numbers in the 5s pattern always end in 5 or 0!",
      takeaway: "Found the missing middle number in a 5s pattern"
    },
    {
      id: "log_odd_1",
      world: "logic",
      type: "odd_one_out",
      difficulty: "easy",
      title: "Odd One Out",
      prompt: "Three of these belong together. Tap the ONE that does NOT belong!",
      items: [
        { art: "🚗", label: "Car" },
        { art: "🚌", label: "Bus" },
        { art: "🚲", label: "Bicycle" },
        { art: "⛵", label: "Sailboat" }
      ],
      answerIndex: 3,
      hint: "Think about WHERE they travel! Three have wheels on roads...",
      fact: "A sailboat glides on water, while cars, buses, and bicycles roll on wheels!",
      takeaway: "Classified land vehicles vs. water vehicles"
    },
    {
      id: "log_odd_2",
      world: "logic",
      type: "odd_one_out",
      difficulty: "easy",
      title: "Spot the Clue",
      prompt: "Which one is NOT a fruit?",
      items: [
        { art: "🍓", label: "Strawberry" },
        { art: "🍌", label: "Banana" },
        { art: "🥕", label: "Carrot" },
        { art: "🍇", label: "Grapes" }
      ],
      answerIndex: 2,
      hint: "One of these grows underground as an orange root!",
      fact: "Carrots are root vegetables! Fruits grow from flowers and carry seeds.",
      takeaway: "Told fruits apart from root vegetables"
    },
    {
      id: "log_quiz_1",
      world: "logic",
      type: "quiz",
      difficulty: "hard",
      title: "Height Clue Riddle",
      prompt: "Maya is taller than Sam. Sam is taller than Leo. Who is the SHORTEST?",
      sceneArt: "📏🧒👧👦",
      sceneCaption: "Compare the clues carefully!",
      options: [
        { art: "👧", label: "Maya" },
        { art: "🧒", label: "Sam" },
        { art: "👦", label: "Leo" },
        { art: "🦊", label: "Sparky" }
      ],
      answerIndex: 2,
      hint: "Maya is tallest, Sam is in the middle... so who is shorter than Sam?",
      fact: "Putting clues in order (Maya > Sam > Leo) is called logical deduction!",
      takeaway: "Used two-step logic clues to rank heights"
    },
    {
      id: "log_quiz_hard_math",
      world: "logic",
      type: "quiz",
      difficulty: "hard",
      title: "Two-Step Brainiac",
      prompt: "Aria has 6 stickers. She gives 2 to her friend, then finds 3 more. How many stickers does she have NOW?",
      sceneArt: "⭐➖➕",
      sceneCaption: "Step 1: 6 − 2 = ?   Step 2: Add 3 more!",
      options: [
        { art: "5️⃣", label: "5 stickers" },
        { art: "7️⃣", label: "7 stickers" },
        { art: "8️⃣", label: "8 stickers" },
        { art: "9️⃣", label: "9 stickers" }
      ],
      answerIndex: 1,
      hint: "First take 2 away from 6 (that leaves 4). Now add 3 more to 4!",
      fact: "Breaking big problems into Step 1 and Step 2 makes hard math easy!",
      takeaway: "Solved a 2-step addition & subtraction story"
    },
    {
      id: "log_quiz_hard_legs",
      world: "logic",
      type: "quiz",
      difficulty: "hard",
      title: "Animal Leg Counter",
      prompt: "In the yard there are 2 dogs and 1 bird. How many legs are there IN TOTAL?",
      sceneArt: "🐶🐶🐦",
      sceneCaption: "Count 4 legs per dog and 2 legs per bird!",
      options: [
        { art: "🔢", label: "6 legs" },
        { art: "🔢", label: "8 legs" },
        { art: "🔢", label: "10 legs" },
        { art: "🔢", label: "12 legs" }
      ],
      answerIndex: 2,
      hint: "Dog 1 has 4 legs + Dog 2 has 4 legs = 8. Now add the bird's 2 legs!",
      fact: "4 + 4 + 2 = 10 legs! Multiplying groups and adding is great brain exercise.",
      takeaway: "Calculated total legs across different animals"
    },
    {
      id: "log_quiz_analogy_1",
      world: "logic",
      type: "quiz",
      difficulty: "hard",
      title: "Word Connection",
      prompt: "HOT is to COLD as DAY is to ___?",
      sceneArt: "🔥❄️  |  ☀️❓",
      sceneCaption: "Find the matching opposite!",
      options: [
        { art: "🌞", label: "Sunny" },
        { art: "🌙", label: "Night" },
        { art: "☁️", label: "Cloud" },
        { art: "⏰", label: "Clock" }
      ],
      answerIndex: 1,
      hint: "Hot and Cold are opposites. What is the opposite of Day?",
      fact: "Comparing pairs like this is called an analogy—it builds super thinking skills!",
      takeaway: "Solved a word analogy using opposites"
    },
    {
      id: "log_quiz_clock",
      world: "logic",
      type: "quiz",
      difficulty: "hard",
      title: "Time Detective",
      prompt: "Today is FRIDAY. What day was YESTERDAY?",
      sceneArt: "📅⬅️",
      sceneCaption: "Think one day BACKWARDS from Friday!",
      options: [
        { art: "🎉", label: "Saturday" },
        { art: "🌟", label: "Thursday" },
        { art: "🌤️", label: "Wednesday" },
        { art: "📚", label: "Monday" }
      ],
      answerIndex: 1,
      hint: "Careful! Not tomorrow—what day comes RIGHT BEFORE Friday?",
      fact: "Thursday is right before Friday, and Saturday comes right after Friday!",
      takeaway: "Reasoned backwards with days of the week"
    },
    {
      id: "log_seq_1",
      world: "logic",
      type: "sequence",
      difficulty: "easy",
      title: "Size Order",
      prompt: "Put these from SMALLEST to BIGGEST! Tap them in order.",
      steps: [
        { art: "🐜", label: "Ant" },
        { art: "🐈", label: "Cat" },
        { art: "🐘", label: "Elephant" },
        { art: "🐋", label: "Blue Whale" }
      ],
      hint: "Start with the tiniest creature and end with the giant of the ocean!",
      fact: "The Blue Whale is the largest animal ever known to live on Earth!",
      takeaway: "Ordered creatures from smallest to biggest"
    },
    {
      id: "log_seq_speed_hard",
      world: "logic",
      type: "sequence",
      difficulty: "hard",
      title: "Speed Order",
      prompt: "Order these from SLOWEST to FASTEST!",
      steps: [
        { art: "🐌", label: "Snail" },
        { art: "🚲", label: "Bicycle" },
        { art: "🚆", label: "Fast Train" },
        { art: "🚀", label: "Space Rocket" }
      ],
      hint: "Who crawls slowest on a leaf, and what zooms fastest into outer space?",
      fact: "A space rocket has to travel over 25,000 miles per hour to escape Earth's gravity!",
      takeaway: "Ordered objects from slowest to fastest"
    },
    {
      id: "log_quiz_3",
      world: "logic",
      type: "quiz",
      difficulty: "easy",
      title: "Traffic Light Logic",
      prompt: "The traffic light turns RED. What does the safety rule say to do?",
      sceneArt: "🚦",
      sceneCaption: "Red = Stop • Yellow = Slow • Green = Go",
      options: [
        { art: "🛑", label: "Stop and wait safely" },
        { art: "🏎️", label: "Drive super fast" },
        { art: "🔄", label: "Turn backwards" },
        { art: "📯", label: "Honk for fun" }
      ],
      answerIndex: 0,
      hint: "Red means STOP so cars going the other way can cross safely!",
      fact: "Traffic rules are shared logic that keep everyone safe on the road!",
      takeaway: "Applied traffic signal safety rules"
    },

    // ========================
    // NATURE & ANIMALS
    // ========================
    {
      id: "nat_sort_1",
      world: "nature",
      type: "sort",
      difficulty: "easy",
      title: "Animal Homes",
      prompt: "Help each animal get home! Sort them into LAND or OCEAN.",
      buckets: [
        { id: "land", label: "Lives on Land", icon: "🌳" },
        { id: "ocean", label: "Lives in Ocean", icon: "🌊" }
      ],
      items: [
        { art: "🦁", label: "Lion", bucket: "land" },
        { art: "🐬", label: "Dolphin", bucket: "ocean" },
        { art: "🐙", label: "Octopus", bucket: "ocean" },
        { art: "🦒", label: "Giraffe", bucket: "land" }
      ],
      hint: "Think: Does it swim in deep sea water or walk on land?",
      fact: "Different habitats give animals the food, water, and shelter they need!",
      takeaway: "Sorted land and ocean animal habitats"
    },
    {
      id: "nat_sort_diet_hard",
      world: "nature",
      type: "sort",
      difficulty: "hard",
      title: "Animal Diets (3 Buckets!)",
      prompt: "Brainiac Sort! Match each animal to what it eats: Plants, Meat, or Both!",
      buckets: [
        { id: "herb", label: "Plants Only (Herbivore)", icon: "🌿" },
        { id: "carn", label: "Meat/Fish (Carnivore)", icon: "🥩" },
        { id: "omni", label: "Both (Omnivore)", icon: "🫐" }
      ],
      items: [
        { art: "🐄", label: "Cow", bucket: "herb" },
        { art: "🦈", label: "Shark", bucket: "carn" },
        { art: "🐻", label: "Brown Bear", bucket: "omni" },
        { art: "🐰", label: "Rabbit", bucket: "herb" },
        { art: "🦅", label: "Eagle", bucket: "carn" },
        { art: "🦝", label: "Raccoon", bucket: "omni" }
      ],
      hint: "Cows & rabbits munch plants; sharks & eagles hunt meat/fish; bears & raccoons eat berries AND fish/bugs!",
      fact: "Scientists group eaters into Herbivores (plants), Carnivores (meat), and Omnivores (both)!",
      takeaway: "Classified Herbivores, Carnivores, and Omnivores"
    },
    {
      id: "nat_seq_1",
      world: "nature",
      type: "sequence",
      difficulty: "easy",
      title: "How a Plant Grows",
      prompt: "Put the plant life cycle in order from FIRST to LAST!",
      steps: [
        { art: "🌰", label: "Tiny Seed" },
        { art: "🌱", label: "Baby Sprout" },
        { art: "🌿", label: "Leafy Stem" },
        { art: "🌻", label: "Big Flower" }
      ],
      hint: "Everything starts tucked inside a little seed in the soil!",
      fact: "Seeds need water, warmth, and sunlight to sprout into tall blooming plants!",
      takeaway: "Learned the 4 stages of a plant's life cycle"
    },
    {
      id: "nat_seq_2",
      world: "nature",
      type: "sequence",
      difficulty: "hard",
      title: "Butterfly Magic",
      prompt: "How does a butterfly grow? Put all 4 stages of metamorphosis in order!",
      steps: [
        { art: "🥚", label: "Tiny Egg" },
        { art: "🐛", label: "Caterpillar" },
        { art: "🫛", label: "Chrysalis" },
        { art: "🦋", label: "Butterfly" }
      ],
      hint: "First comes an egg on a leaf, then a hungry caterpillar, then a chrysalis!",
      fact: "This amazing transformation is called metamorphosis!",
      takeaway: "Ordered butterfly metamorphosis"
    },
    {
      id: "nat_odd_1",
      world: "nature",
      type: "odd_one_out",
      difficulty: "easy",
      title: "Bird Detective",
      prompt: "All of these are birds, EXCEPT one CANNOT fly in the sky! Which one?",
      items: [
        { art: "🦅", label: "Eagle" },
        { art: "🐧", label: "Penguin" },
        { art: "🦜", label: "Parrot" },
        { art: "🦉", label: "Owl" }
      ],
      answerIndex: 1,
      hint: "One of these uses its wings like flippers to zoom underwater!",
      fact: "Penguins are flightless birds—their strong wings help them swim super fast!",
      takeaway: "Learned that penguins swim instead of fly"
    },
    {
      id: "nat_odd_spider_hard",
      world: "nature",
      type: "odd_one_out",
      difficulty: "hard",
      title: "Bug vs. Arachnid",
      prompt: "Insects have 6 legs. Three of these are insects, and ONE has 8 legs! Which one is NOT an insect?",
      items: [
        { art: "🐜", label: "Ant" },
        { art: "🐝", label: "Bee" },
        { art: "🕷️", label: "Spider" },
        { art: "🐞", label: "Ladybug" }
      ],
      answerIndex: 2,
      hint: "Count the legs! Which creature spins webs and has 8 legs?",
      fact: "Spiders are arachnids with 8 legs—insects like ants, bees, and ladybugs always have 6 legs!",
      takeaway: "Learned insects have 6 legs while spiders have 8"
    },
    {
      id: "nat_quiz_2",
      world: "nature",
      type: "quiz",
      difficulty: "easy",
      title: "Busy Pollinators",
      prompt: "Which insect visits flowers to drink nectar and makes yummy honey?",
      sceneArt: "🌸🍯",
      sceneCaption: "Buzzing from blossom to blossom!",
      options: [
        { art: "🐜", label: "Ant" },
        { art: "🐝", label: "Honeybee" },
        { art: "🕷️", label: "Spider" },
        { art: "🪲", label: "Beetle" }
      ],
      answerIndex: 1,
      hint: "It goes 'Buzzzz!' and carries yellow pollen on its fuzzy legs!",
      fact: "Bees help plants make fruits and seeds by carrying pollen from flower to flower!",
      takeaway: "Learned how bees pollinate flowers"
    },
    {
      id: "nat_quiz_camo_hard",
      world: "nature",
      type: "quiz",
      difficulty: "hard",
      title: "Nature Disguise",
      prompt: "A chameleon changes skin colour to blend into leaves. What is this smart survival trick called?",
      sceneArt: "🦎🌿",
      sceneCaption: "Now you see me... now you don't!",
      options: [
        { art: "🫥", label: "Camouflage" },
        { art: "😴", label: "Hibernation" },
        { art: "✈️", label: "Migration" },
        { art: "🔊", label: "Echo" }
      ],
      answerIndex: 0,
      hint: "It starts with 'C'—blending in with colours and patterns around you!",
      fact: "Camouflage helps animals hide from predators or sneak up on their dinner!",
      takeaway: "Learned the science word 'Camouflage'"
    },
    {
      id: "nat_sort_2",
      world: "nature",
      type: "sort",
      difficulty: "easy",
      title: "Living or Non-Living?",
      prompt: "Living things grow, breathe, and need food or water. Sort these!",
      buckets: [
        { id: "living", label: "Living Thing", icon: "🌱" },
        { id: "nonliving", label: "Non-Living", icon: "🪨" }
      ],
      items: [
        { art: "🐶", label: "Puppy", bucket: "living" },
        { art: "🪨", label: "Rock", bucket: "nonliving" },
        { art: "🌲", label: "Pine Tree", bucket: "living" },
        { art: "⚽", label: "Soccer Ball", bucket: "nonliving" }
      ],
      hint: "Ask yourself: Does it grow bigger and need water to stay alive?",
      fact: "Trees, animals, and people are living things—even plants breathe and grow!",
      takeaway: "Distinguished living from non-living things"
    },

    // ========================
    // SPACE & EARTH
    // ========================
    {
      id: "spa_quiz_1",
      world: "space",
      type: "quiz",
      difficulty: "easy",
      title: "Our Bright Star",
      prompt: "What gives Earth light and warmth every day?",
      sceneArt: "🌍✨",
      sceneCaption: "Without it, Earth would be freezing cold and dark!",
      options: [
        { art: "🌙", label: "The Moon" },
        { art: "☀️", label: "The Sun" },
        { art: "🪐", label: "Saturn" },
        { art: "☄️", label: "A Comet" }
      ],
      answerIndex: 1,
      hint: "It shines bright golden in the daytime sky!",
      fact: "The Sun is actually a giant, glowing star at the center of our solar system!",
      takeaway: "Learned that the Sun is Earth's closest star"
    },
    {
      id: "spa_quiz_2",
      world: "space",
      type: "quiz",
      difficulty: "easy",
      title: "The Red Planet",
      prompt: "Which planet is nicknamed the 'Red Planet' because of its rusty red dust?",
      sceneArt: "🚀🔴",
      sceneCaption: "Space rovers explore this dusty neighbor!",
      options: [
        { art: "🌍", label: "Earth" },
        { art: "🔴", label: "Mars" },
        { art: "🪐", label: "Saturn" },
        { art: "🔵", label: "Neptune" }
      ],
      answerIndex: 1,
      hint: "Its name starts with 'M' and matches the red colour!",
      fact: "Mars looks red because its soil has lots of iron rust!",
      takeaway: "Identified Mars as the Red Planet"
    },
    {
      id: "spa_quiz_4",
      world: "space",
      type: "quiz",
      difficulty: "hard",
      title: "Day and Night",
      prompt: "Why do we have DAY and NIGHT on Earth?",
      sceneArt: "🌞🌍🌙",
      sceneCaption: "Think about how Earth moves in space!",
      options: [
        { art: "🔄", label: "Earth spins like a top" },
        { art: "💡", label: "The Sun turns off like a lamp" },
        { art: "☁️", label: "Clouds cover the whole Sun" },
        { art: "🚀", label: "Rockets push the Moon" }
      ],
      answerIndex: 0,
      hint: "When our side of Earth faces the Sun it's daytime; when it spins away...",
      fact: "Earth takes 24 hours (one full day) to spin all the way around once!",
      takeaway: "Learned that Earth's spin causes day and night"
    },
    {
      id: "spa_quiz_antarctica_hard",
      world: "space",
      type: "quiz",
      difficulty: "hard",
      title: "World Geography",
      prompt: "Which icy, freezing continent at the bottom of Earth is home to emperor penguins?",
      sceneArt: "🌍❄️🐧",
      sceneCaption: "Explore the 7 continents of Earth!",
      options: [
        { art: "🌴", label: "Africa" },
        { art: "🧊", label: "Antarctica" },
        { art: "🦘", label: "Australia" },
        { art: "🗽", label: "North America" }
      ],
      answerIndex: 1,
      hint: "Its name starts with 'Ant' and sits right over the South Pole!",
      fact: "Antarctica is the coldest, windiest continent on Earth—covered almost completely in ice!",
      takeaway: "Located Antarctica at the South Pole"
    },
    {
      id: "spa_quiz_gravity_hard",
      world: "space",
      type: "quiz",
      difficulty: "hard",
      title: "Invisible Force",
      prompt: "When you jump up, why do you always land back on the ground instead of floating into space?",
      sceneArt: "🌍⬇️🍎",
      sceneCaption: "Isaac Newton wondered this when an apple fell!",
      options: [
        { art: "🧲", label: "Gravity pulls us toward Earth" },
        { art: "🌬️", label: "Wind pushes us down" },
        { art: "👟", label: "Heavy shoes stick to grass" },
        { art: "☁️", label: "Clouds bounce us back" }
      ],
      answerIndex: 0,
      hint: "It starts with 'G'—Earth's invisible pull that keeps oceans and feet on the ground!",
      fact: "Gravity is the invisible force that keeps planets orbiting the Sun and keeps us grounded!",
      takeaway: "Discovered how gravity keeps things on Earth"
    },
    {
      id: "spa_seq_1",
      world: "space",
      type: "sequence",
      difficulty: "hard",
      title: "Journey of Rain",
      prompt: "How does rain happen? Put all 4 Water Cycle steps in order!",
      steps: [
        { art: "☀️", label: "Sun Warms Water" },
        { art: "💨", label: "Vapor Rises Up" },
        { art: "☁️", label: "Clouds Form" },
        { art: "🌧️", label: "Rain Falls Down" }
      ],
      hint: "First the warm Sun heats up puddles and oceans, turning water into invisible mist!",
      fact: "Earth recycles the exact same water over and over through the Water Cycle!",
      takeaway: "Ordered the 4 steps of the Water Cycle"
    },
    {
      id: "spa_seq_seasons_hard",
      world: "space",
      type: "sequence",
      difficulty: "hard",
      title: "Wheel of Seasons",
      prompt: "Starting with blooming SPRING, put the 4 seasons in order!",
      steps: [
        { art: "🌸", label: "Spring" },
        { art: "☀️", label: "Summer" },
        { art: "🍂", label: "Autumn (Fall)" },
        { art: "❄️", label: "Winter" }
      ],
      hint: "Flowers bloom in Spring, then warm Summer, then falling leaves in Autumn...",
      fact: "Earth's slight tilt as it orbits the Sun gives us all four seasons each year!",
      takeaway: "Ordered the 4 seasons of the year"
    },
    {
      id: "spa_sort_1",
      world: "space",
      type: "sort",
      difficulty: "easy",
      title: "Weather Wardrobe",
      prompt: "Match each item to SUNNY or RAINY weather!",
      buckets: [
        { id: "sunny", label: "Sunny Day", icon: "☀️" },
        { id: "rainy", label: "Rainy Day", icon: "🌧️" }
      ],
      items: [
        { art: "🕶️", label: "Sunglasses", bucket: "sunny" },
        { art: "☂️", label: "Umbrella", bucket: "rainy" },
        { art: "🥾", label: "Rain Boots", bucket: "rainy" },
        { art: "🧢", label: "Sun Hat", bucket: "sunny" }
      ],
      hint: "Think about what shades your eyes vs. keeps puddles off your toes!",
      fact: "Checking the weather forecast helps us dress smartly for each day!",
      takeaway: "Matched clothing to sunny and rainy weather"
    },
    {
      id: "spa_odd_1",
      world: "space",
      type: "odd_one_out",
      difficulty: "easy",
      title: "Earth Explorer",
      prompt: "Three of these are landforms on Earth. Which one is in OUTER SPACE?",
      items: [
        { art: "🌋", label: "Volcano" },
        { art: "🏔️", label: "Mountain" },
        { art: "🪐", label: "Saturn" },
        { art: "🏝️", label: "Island" }
      ],
      answerIndex: 2,
      hint: "Volcanoes, mountains, and islands are on Earth. Which one is far away in space?",
      fact: "Earth has amazing landforms like mountains, valleys, islands, and oceans!",
      takeaway: "Identified Earth landforms vs. outer space planets"
    },

    // ========================
    // EVERYDAY SCIENCE & WORLD
    // ========================
    {
      id: "sci_sort_1",
      world: "science",
      type: "sort",
      difficulty: "easy",
      title: "Sink or Float?",
      prompt: "Science lab! Predict whether each item SINKS or FLOATS in water.",
      buckets: [
        { id: "float", label: "Floats on Top", icon: "🎈" },
        { id: "sink", label: "Sinks to Bottom", icon: "⚓" }
      ],
      items: [
        { art: "🦆", label: "Rubber Duck", bucket: "float" },
        { art: "🪨", label: "Heavy Rock", bucket: "sink" },
        { art: "🪵", label: "Wooden Log", bucket: "float" },
        { art: "🔑", label: "Metal Key", bucket: "sink" }
      ],
      hint: "Heavy, packed-tight metal and stone sink, while airy rubber and wood float!",
      fact: "Whether something floats depends on buoyancy and density!",
      takeaway: "Tested sink vs. float science predictions"
    },
    {
      id: "sci_sort_states_hard",
      world: "science",
      type: "sort",
      difficulty: "hard",
      title: "Solid, Liquid, or Gas!",
      prompt: "Brainiac Lab! Sort all 6 items into SOLID, LIQUID, or GAS!",
      buckets: [
        { id: "solid", label: "Solid (Keeps Shape)", icon: "🧱" },
        { id: "liquid", label: "Liquid (Pours)", icon: "💧" },
        { id: "gas", label: "Gas (Floats Around)", icon: "💨" }
      ],
      items: [
        { art: "🧊", label: "Ice Block", bucket: "solid" },
        { art: "🥛", label: "Milk", bucket: "liquid" },
        { art: "🎈", label: "Helium Air", bucket: "gas" },
        { art: "🪨", label: "Rock", bucket: "solid" },
        { art: "🍯", label: "Honey", bucket: "liquid" },
        { art: "♨️", label: "Kettle Steam", bucket: "gas" }
      ],
      hint: "Solids hold their shape, liquids flow and splash, and gases spread out in the air!",
      fact: "Everything around us is made of matter—usually as a solid, liquid, or gas!",
      takeaway: "Sorted Solid, Liquid, and Gas states of matter"
    },
    {
      id: "sci_quiz_1",
      world: "science",
      type: "quiz",
      difficulty: "easy",
      title: "Melting Magic",
      prompt: "What happens if you leave an ice cube in a warm sunny room?",
      sceneArt: "🧊☀️",
      sceneCaption: "Solid ice meets warm heat...",
      options: [
        { art: "💧", label: "It melts into liquid water" },
        { art: "🪨", label: "It turns into a rock" },
        { art: "🔥", label: "It catches on fire" },
        { art: "🌱", label: "It grows leaves" }
      ],
      answerIndex: 0,
      hint: "Ice is frozen water! When ice warms up, it turns back into...",
      fact: "Water can be a SOLID (ice), a LIQUID (water), or a GAS (steam)!",
      takeaway: "Learned how heat melts solid ice into liquid water"
    },
    {
      id: "sci_quiz_3",
      world: "science",
      type: "quiz",
      difficulty: "easy",
      title: "Five Senses",
      prompt: "You hear your favorite song playing in another room! Which body part senses sound?",
      sceneArt: "🎵❓",
      sceneCaption: "Tap the sense organ that catches sound waves!",
      options: [
        { art: "👀", label: "Eyes" },
        { art: "👂", label: "Ears" },
        { art: "👃", label: "Nose" },
        { art: "👅", label: "Tongue" }
      ],
      answerIndex: 1,
      hint: "Which part on the sides of your head listens to music?",
      fact: "Our 5 senses—sight, hearing, smell, taste, and touch—help our brain explore!",
      takeaway: "Matched hearing to the ears (5 senses)"
    },
    {
      id: "sci_quiz_4",
      world: "science",
      type: "quiz",
      difficulty: "hard",
      title: "Shadow Trick",
      prompt: "When you stand outside in sunshine, how is your shadow made?",
      sceneArt: "☀️🧍⬛",
      sceneCaption: "Why is there a dark shape on the ground?",
      options: [
        { art: "🖐️", label: "Your body blocks the sunlight" },
        { art: "🖌️", label: "Someone painted the grass" },
        { art: "🌧️", label: "Water spilled behind you" },
        { art: "🧲", label: "The ground pulls dark paint" }
      ],
      answerIndex: 0,
      hint: "Light travels in straight lines—what happens when your body gets in the way?",
      fact: "Shadows happen whenever a solid object blocks a beam of light!",
      takeaway: "Learned how blocking light creates shadows"
    },
    {
      id: "sci_quiz_skeleton_hard",
      world: "science",
      type: "quiz",
      difficulty: "hard",
      title: "Body Armor",
      prompt: "Which hard framework inside your body holds you upright and protects your brain and heart?",
      sceneArt: "🦴🧠❤️",
      sceneCaption: "Tap what is made of 206 bones!",
      options: [
        { art: "🦴", label: "Skeleton" },
        { art: "🫁", label: "Lungs" },
        { art: "👅", label: "Tongue" },
        { art: "💇", label: "Hair" }
      ],
      answerIndex: 0,
      hint: "Your skull and rib cage are part of this bony frame!",
      fact: "An adult human skeleton has 206 strong bones—and drinking milk/calcium keeps them tough!",
      takeaway: "Learned how the skeleton protects organs"
    },
    {
      id: "sci_quiz_plantfood_hard",
      world: "science",
      type: "quiz",
      difficulty: "hard",
      title: "Plant Kitchen",
      prompt: "Trees don't eat sandwiches! Which green part of a plant acts like a kitchen to make food from sunlight?",
      sceneArt: "☀️💧🌳",
      sceneCaption: "Where does photosynthesis happen?",
      options: [
        { art: "🍃", label: "Green Leaves" },
        { art: "🪨", label: "Nearby Rocks" },
        { art: "🐛", label: "Caterpillars" },
        { art: "🪱", label: "Earthworms" }
      ],
      answerIndex: 0,
      hint: "Look for the green flat parts reaching toward the sunlight!",
      fact: "Leaves use sunlight, water, and air to make sugar food—a process called photosynthesis!",
      takeaway: "Learned how leaves make plant food from sunlight"
    },
    {
      id: "sci_sort_2",
      world: "science",
      type: "sort",
      difficulty: "easy",
      title: "Energy Detectives",
      prompt: "Sort these! Does it need ELECTRICITY, or does it run on MUSCLE/WIND power?",
      buckets: [
        { id: "electric", label: "Needs Electricity", icon: "⚡" },
        { id: "no_electric", label: "No Electricity Needed", icon: "💪" }
      ],
      items: [
        { art: "📺", label: "Television", bucket: "electric" },
        { art: "🪁", label: "Kite", bucket: "no_electric" },
        { art: "🛴", label: "Kick Scooter", bucket: "no_electric" },
        { art: "🔦", label: "Flashlight", bucket: "electric" }
      ],
      hint: "Does it plug into a wall or use batteries? If yes, it needs electricity!",
      fact: "A kite flies using wind energy, while flashlights use battery electricity!",
      takeaway: "Identified everyday things that use electricity"
    },
    {
      id: "sci_seq_1",
      world: "science",
      type: "sequence",
      difficulty: "easy",
      title: "Healthy Teeth Routine",
      prompt: "Put the tooth-brushing steps in smart logical order!",
      steps: [
        { art: "🪥", label: "Put Paste on Brush" },
        { art: "😁", label: "Brush All Teeth" },
        { art: "💧", label: "Rinse with Water" }
      ],
      hint: "First get the toothbrush ready, then scrub, then rinse clean!",
      fact: "Brushing for 2 minutes morning and night keeps cavity-causing sugar bugs away!",
      takeaway: "Ordered a healthy daily routine step by step"
    },
    {
      id: "sci_quiz_5",
      world: "science",
      type: "quiz",
      difficulty: "easy",
      title: "Colour Mixing",
      prompt: "If you mix YELLOW paint and BLUE paint together, what new colour do you get?",
      sceneArt: "💛 + 💙 = ❓",
      sceneCaption: "Think like a painter in the art lab!",
      options: [
        { art: "💚", label: "Green" },
        { art: "💜", label: "Purple" },
        { art: "🧡", label: "Orange" },
        { art: "🖤", label: "Black" }
      ],
      answerIndex: 0,
      hint: "Sunny yellow plus sky blue makes the colour of grass and leaves!",
      fact: "Red, yellow, and blue are primary colours—mixing them creates green, orange, and purple!",
      takeaway: "Mixed primary colours: Yellow + Blue = Green"
    },
    {
      id: "sci_quiz_color_hard",
      world: "science",
      type: "quiz",
      difficulty: "hard",
      title: "Painter's Trick",
      prompt: "What new colour do you create when you mix RED paint and BLUE paint?",
      sceneArt: "❤️ + 💙 = ❓",
      sceneCaption: "Mix two primary colours in the art studio!",
      options: [
        { art: "💚", label: "Green" },
        { art: "💜", label: "Purple" },
        { art: "🧡", label: "Orange" },
        { art: "💛", label: "Yellow" }
      ],
      answerIndex: 1,
      hint: "Think of grapes and violets—red + blue makes...",
      fact: "Red + Blue = Purple, and Red + Yellow = Orange!",
      takeaway: "Mixed primary colours: Red + Blue = Purple"
    },
    {
      id: "sci_odd_1",
      world: "science",
      type: "odd_one_out",
      difficulty: "hard",
      title: "Recycle Hero",
      prompt: "Three of these go in the RECYCLING bin (paper, metal, plastic). Which one is FOOD WASTE for compost?",
      items: [
        { art: "📰", label: "Newspaper" },
        { art: "🍌", label: "Banana Peel" },
        { art: "🥫", label: "Soup Can" },
        { art: "🧴", label: "Plastic Bottle" }
      ],
      answerIndex: 1,
      hint: "Which one used to be a fruit and can turn into rich garden soil?",
      fact: "Banana peels break down naturally in compost to feed hungry garden plants!",
      takeaway: "Sorted recyclables from compostable food scraps"
    }
  ];

  global.BRP = global.BRP || {};
  global.BRP.WonderPuzzles = {
    WORLDS,
    PUZZLES
  };
})(window);
