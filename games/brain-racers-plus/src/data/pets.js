(function () {
  window.BRP = window.BRP || {};

  // Ride-along pets: they sit on your vehicle, bounce while you race and dance when you win.
  // dance = CSS animation name used on the results podium & play HUD (see styles.css "pet-")
  const PETS = [
    { id: "none", name: "No Pet", emoji: "🚫", price: 0, dance: "bounce", desc: "Ride solo!" },
    { id: "puppy", name: "Speedy Puppy", emoji: "🐶", price: 12, dance: "wiggle", desc: "Wags its tail when you're right!" },
    { id: "owl", name: "Wise Owl", emoji: "🦉", price: 15, dance: "bounce", desc: "Hoots for every clever answer." },
    { id: "monkey", name: "Cheeky Monkey", emoji: "🐵", price: 18, dance: "wiggle", desc: "Loves bananas and big jumps!" },
    { id: "dino", name: "Baby Dino", emoji: "🦖", price: 20, dance: "stomp", desc: "A tiny T-Rex with a BIG roar!" },
    { id: "robot", name: "Robo Buddy", emoji: "🤖", price: 25, dance: "spin", desc: "Beep boop! Super brain power!" },
    { id: "cat", name: "Rocket Cat", emoji: "🐱", price: 30, dance: "spin", desc: "Zooms faster than a comet!" },
    { id: "shark", name: "Turbo Shark", emoji: "🦈", price: 35, dance: "stomp", desc: "Chomps through obstacles!" },
    { id: "unicorn", name: "Rainbow Unicorn", emoji: "🦄", price: 40, dance: "bounce", desc: "Sprinkles sparkles everywhere!" },
    { id: "dragon", name: "Fire Dragon", emoji: "🐉", price: 60, dance: "spin", desc: "The legendary champion pet!" }
  ];

  function getPet(id) {
    return PETS.find((p) => p.id === id) || PETS[0];
  }

  window.BRP.Pets = { PETS, getPet };
})();
