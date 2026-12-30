/* More for Molly and Pippi to say, each in her own way: when you tap them, on the phone, and when the two of them chat.
   Every line shows up in the game's Voices list, so the kids can record it in their own voice. Add a line anywhere and it just works. */
window.MP = (() => {
  const TAP = {
    molly: ['Hee hee, that tickles!', 'Do you like my crown?', 'Hop, hop, hooray!', 'You are so sweet!', 'Would you like some tea?', 'Bunny hugs for everybody!', 'Twirl with me!', 'I smell flowers!',
      'My ears are extra floppy today!', 'A princess is always kind!', 'I love my castle!', 'Can you hop as high as me?', 'You make me so happy!', 'Shh, I hid a carrot cake!', 'What should I wear today?',
      'I think I hear music!', 'You did that all by yourself? Wow!', 'Let\'s share our snacks!', 'Best day ever!', 'Who wants to go to the ice cream shop?', 'Ice cream makes everything better!', 'Let\'s go on an adventure!', 'Ooh, what\'s over there?'],
    pippi: ['Tweet! You found me!', 'La la la, sing with me!', 'I\'m little, but I\'m brave!', 'Flap, flap, flap!', 'Watch me fly!', 'Cheep cheep! Hee hee!', 'I made up a new song!', 'Can I sit on your shoulder?',
      'I\'m not scared of anything! Okay, maybe thunder.', 'I can see everything from up here!', 'My tummy says it\'s snack time!', 'Do you know any songs?', 'I hatched in a flower garden!', 'Higher! Higher! Whee!', 'Tiny wings, big dreams!',
      'Is it time to dance yet?', 'I can sing really loud. Laaaa!', 'You\'re my favorite!', 'Follow me, I know the way!', 'Peep peep, coming through!', 'Zoom! Too fast for you!', 'Boing, boing, boing!', 'Party time! Woo hoo!', 'Action Pippi to the rescue!', 'Did you see that? I\'m super fast!', 'Tea party in the castle! Come on!', 'I love hanging out with Molly!', 'Jump with me! One, two, three!', 'Hee hee, catch me if you can!'] };
  const PHONE = {
    molly: {
      hi: ['Hello, hello! The princess is in!', 'Oh, I hoped it was you!', 'Hi! I was brushing my ears!', 'You called at just the right time!', 'Hello! Guess what? I baked a cake!', 'Hi! It is so sunny at the castle!', 'Hello! I was picking a new dress!', 'Hee hee, my phone tickled my paw!', 'Hi! Tell me about your day!', 'Hello! I was writing you a letter!'],
      doing: ['I\'m having tea with my teddy bears!', 'I\'m trying on every dress in my closet!', 'I\'m baking a carrot cake!', 'I\'m watering the castle flowers!', 'I\'m at the ice cream shop! Strawberry, yum!', 'I\'m practicing my princess wave!', 'I\'m hiding from Pippi. Shh, hide and seek!', 'I\'m putting sparkles on my crown!', 'I\'m reading a story about a dragon who likes hugs!'],
      play: ['Yes! Let\'s have a castle tea party!', 'Yes! Let\'s play dress up!', 'I\'ll bring the bubbles!', 'Let\'s have a hopping race!', 'Ooh, yes! Hide and seek! You count first!', 'Let\'s ride the carousel!', 'Let\'s go to the ice cream shop! My treat!'],
      joke: ['What do you call a bunny with a crown? A hare-ess!', 'How do bunnies fly? On a hare-plane!', 'Where do bunnies eat breakfast? I hop!', 'Why was the teddy bear not hungry? He was already stuffed!', 'What is a princess\'s favorite time? Knight time!', 'What do you get from a pampered cow? Spoiled milk!'],
      love: ['I love you to the castle and back!', 'My heart just went hop!', 'I love you more than carrot cake!', 'You are a true friend!', 'Big, big bunny hug!'],
      bye: ['Bye bye! Hop to you later!', 'Goodbye, my sweet friend!', 'Bye! I\'m sending you a hug!', 'See you at the castle!', 'Bye! Dream of rainbows!'] },
    pippi: {
      hi: ['Zoom! I answered super fast!', 'Hi! Are you ready to party?', 'Hello! Hello! Hello! That\'s my echo!', 'Peep peep! Who is it? It\'s you!', 'Hi! Want to hear me whistle?', 'Hello from the top of a tree!', 'Hi! I just woke up the sun!', 'Tweet! I picked up with my foot!', 'Hello! I learned a new song!', 'Hi! I\'m wearing my bow!', 'Yoo hoo! It\'s Pippi!', 'Hi! I flew all the way around the castle!'],
      doing: ['I\'m having a tea party in the castle!', 'I\'m throwing a party! Woo hoo!', 'I\'m jumping on the bed! Boing!', 'I\'m racing my shadow. I\'m winning!', 'I\'m hanging out with Molly!', 'I\'m singing to the flowers!', 'I\'m building a tiny nest!', 'I\'m practicing my loop the loop!', 'I\'m eating a sunflower seed. Crunch!', 'I\'m teaching the ducklings a song!', 'I\'m riding on Molly\'s head!', 'I\'m splashing in a puddle!', 'I\'m being very, very brave!'],
      play: ['Yes! I\'m already there! I\'m fast!', 'Party at the castle! Go, go, go!', 'Yes! I\'ll race you to the rainbow!', 'Let\'s make a band! I\'ll sing!', 'Let\'s go flying!', 'Yes! Let\'s splash at the beach!', 'Follow the leader! I\'m the leader!', 'Roller coaster! I\'ll hold on tight!'],
      joke: ['Why did the bird go to school? To learn her tweets and letters!', 'What do you give a sick bird? Tweet-ment!', 'What bird is always sad? A blue bird!', 'Why do birds fly south? It\'s too far to walk!', 'What do you call two birds in love? Tweethearts!', 'Knock knock! Who\'s there? Tweet! Tweet who? No, owls say who!'],
      love: ['I love you, tweet tweet!', 'I love you as big as the sky!', 'I made you a love song! La la la!', 'You\'re my favorite person to sing to!', 'Tiny kiss! Peep!'],
      bye: ['Bye! Tweet you later!', 'Bye bye! Fly safe!', 'La la la, bye bye bye!', 'Off I go! Flap flap flap!', 'Bye! I\'ll sing you a sleepy song!'] } };
  // the two of them together: Molly's line, then Pippi's
  const CHATS = [['Pippi, will you sing for us?', 'La la la! Of course!'], ['Does my crown look straight?', 'It looks perfect, princess!'], ['Shall we have tea, Pippi?', 'Yes! With tiny cups!'], ['You are so brave, Pippi!', 'Brave as a dragon!'],
    ['Race you to the flowers!', 'No fair, I have tiny legs!'], ['Do you want a ride on my head?', 'Yes please! Giddy up!'], ['I made you a tiny crown!', 'I love it! I love it!'], ['What do you see up there?', 'I see a cloud like a cupcake!'],
    ['You\'re my very best friend.', 'You\'re mine too, Molly!'], ['Let\'s dance, Pippi!', 'Flap, flap, spin!', 'dance'], ['Can you do a loop the loop?', 'Easy peasy! Watch!', 'flip'], ['Did you hear a noise?', 'That was my tummy. Hee hee!'],
    ['Pippi, where are you?', 'Behind you! Surprise!'], ['I saved you the last cookie.', 'Let\'s share it!']];
  // longer talks, back and forth: Molly starts, then Pippi, then Molly...
  // From Tevy: Molly loves the ice cream shop. Pippi loves being with Molly, tea parties in the castle, and parties; she's all action, jumps around, and is super fast.
  const TALKS = [
    ['Pippi, let\'s go to the ice cream shop!', 'Yes! What flavor do you want?', 'Strawberry, with extra sprinkles!', 'I want one as big as my head!', 'Your head is tiny, Pippi!', 'Then I want two!'],
    ['I love the ice cream shop so much.', 'You were there yesterday!', 'I know. I miss it already!', 'Hee hee! Let\'s go again!'],
    ['Uh oh, my ice cream is melting!', 'Lick it fast! Lick it fast!', 'It\'s on my nose!', 'You look like a snow bunny!'],
    ['What do you like to do, Pippi?', 'I like to sing and fly! What about you?', 'I like ice cream, and dressing up!', 'Let\'s do all of it today!'],
    ['What song are you singing?', 'It\'s called Pippi Is The Best!', 'Is there a part about me?', 'Yes! Molly, Molly, you are so jolly!', 'I love it! Sing it again!'],
    ['Should I wear the pink dress or the purple dress?', 'Wear both!', 'Both? I\'ll look like a cupcake!', 'I love cupcakes!'],
    ['It\'s dark in that cave.', 'I\'m brave! I\'ll go first!', 'What if there\'s a dragon?', 'Then I\'ll sing him a sleepy song.', 'Good idea. Dragons love naps!'],
    ['It\'s tea time at the castle, Pippi.', 'My favorite! Can we invite the teddy bears?', 'Of course! Teddy likes honey in his tea.', 'And I like cookies in my tummy!'],
    ['I\'m going to the ice cream shop!', 'I\'ll have a tea party in the castle!', 'Save me a cup of tea!', 'Save me a lick of ice cream!'],
    ['Want to race, Pippi?', 'Ready, set, zoom! I won!', 'I didn\'t even start yet!', 'I\'m super duper fast!', 'You\'re faster than a race car!'],
    ['What should we do tonight?', 'Party! Party! Party!', 'With balloons?', 'And cake! And jumping! And more cake!', 'You are the party queen, Pippi!'],
    ['Pippi, why are you jumping?', 'Because standing still is boring!', 'Can I jump too?', 'Yes! Boing, boing, boing!'],
    ['Slow down, Pippi! I can\'t see you!', 'I\'m over here! Now I\'m over there!', 'Whoa, you\'re like a little rocket!', 'Zoom! Hi! Zoom! Bye!'],
    ['What\'s your favorite thing in the world?', 'Hanging out with you!', 'Aww, that\'s mine too!', 'High five! High wing!'],
    ['Let\'s play hide and seek!', 'Okay! I\'m hiding!', 'Pippi, I can hear you singing.', 'Oops! La la la, you can\'t see me!'],
    ['How do you fly so high?', 'I flap and I think happy thoughts!', 'I\'m flapping my ears!', 'You hopped! That\'s bunny flying!'],
    ['What should we be when we grow up?', 'I\'ll be a singing pilot!', 'I\'ll have my own ice cream shop!', 'I\'ll fly your ice cream to everybody!'],
    ['I\'m a little sad today.', 'Oh no! Do you want a tiny hug?', 'Yes, please.', 'There! Tiny hugs are the strongest.', 'I feel better already!']
  ].map(t => Object.assign(t, { talk: true }));
  const bags = {}, next = (id, list) => { if (!bags[id] || !bags[id].length) bags[id] = list.slice(); return bags[id].splice(Math.floor(Math.random() * bags[id].length), 1)[0]; };   // everything once before a repeat
  return { TAP, PHONE, CHATS, TALKS, longTalk: () => next('talk', TALKS), tap: k => next('tap' + k, TAP[k]), chat: () => next('chat', CHATS), phone: (k, what) => PHONE[k] && PHONE[k][what] && what !== 'hi' ? next(k + what, PHONE[k][what]) : null,
    all: () => ['molly', 'pippi'].flatMap(k => TAP[k].concat(...Object.values(PHONE[k])).map((t, i) => Object.assign([t], { who: k, head: i ? '' : k === 'molly' ? '🐰 Molly says' : '🐥 Pippi says' }))) };
})();
