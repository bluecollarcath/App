'use strict';
// ================= STORY =================
// Original story & characters. Arroyo Seco County, Texas, September 1983.

const CARDS = {
  prologue: [
    `My granddaddy was sheriff of this county. My daddy was sheriff of this county. I been sheriff of it thirty-one years, and I'll tell you what the job is. The job is you stand between people and what they're fixin' to do to each other. That's all it ever was.`,
    `Used to be you could see it coming. A man got drunk and mean, you knew where he drank. A man stole cattle, you knew whose cattle. Now there's money comes across that river and I can't see where it goes. It goes into people. It sits in 'em like water in caliche. You can't see it from the top, but you dig down and the whole ground is wet with it.`,
    `My wife used to say I was lookin' for a world that only ever existed in my head. She's been gone two years now. I expect she was right. I expect she usually was.\n\n            — Amos Pruitt, Sheriff, Arroyo Seco County`,
    `ARROYO SECO COUNTY, TEXAS\nSEPTEMBER, 1983`
  ],
  ruby: [
    `THE FILL-UP. HIGHWAY 90. 11:52 PM.\n\nThe man in the gray suit set a bottle of mineral water on the counter and did not pay for it.\n\n"You're open late," he said.\n"Till midnight," said Ruby. "Eight minutes."\n"Do you owe anyone money, Ruby?"\n\nShe looked down at the name tag on her own chest as though it had betrayed her. "I got a note on the Buick."\n"To whom."\n"Bank in Fort Stockton."`,
    `He took out a small ledger and a pencil and wrote something in it. He held the page so she could not see.\n\n"Anyone else."\n"No sir."\n"No one has ever done you a kindness you did not repay."\n"I don't... I guess not. No."\n\nHe looked at her for a long time. Then he drew a single line through what he had written.\n\n"Then you're square," he said. "Most people aren't. Most people walk around carrying debts they don't know about, and when someone comes to collect, they call it bad luck."`,
    `He set coins on the counter for the water. The exact amount.\n\n"There was a plane," he said. "It came down east of here. Someone drove out to it this morning. An old pickup. Blue. You'd have seen it pass."\n\nRuby said nothing for a while. She was thinking about the Buick, and about the line through her name.\n\n"Cal Rennick drives a blue Ford," she said.`
  ],
  pruitt: [
    `THE SALT FLATS. AFTERNOON.\n\nDeputy Ortega stood off a ways from the wreck with his hat in his hands like he was in church.\n\n"Pilot was shot before she came down," Pruitt said. "You can see it. He was flyin' left-handed at the end."\n"Yes sir."\n"Somebody walked off from here. Small feet. And somebody drove up after. Old tires, no tread to speak of."\n\nHe crouched by the tracks a long time. His knees told him about it.\n\n"Wes come in today?"\n"No sir. Called in sick."\n"Twice this week."\n"Yes sir."`,
    `Pruitt stood. Way out at the edge of the flats the heat made the mountains float, like they'd come loose from the world.\n\n"When I was your age I thought this job was about catchin' people," he said. "It ain't. It's about bein' the last one to see a thing before it goes wrong for good. That's all. You just get to watch it go."`
  ],
  hollister: [
    `HOLLISTER RANCH. DUSK.\n\nLyle Hollister had his rifle across his knees on the porch when the gray car came up the drive. He did not lift it.\n\n"I paid you," Hollister said. "I'm the one hired you."\n"You are," said Lisle. He sat in the other chair without being asked. "You hired me to close the books. All of them. You didn't read what you were asking for. People rarely do."\n"I been on this land sixty years."\n"I know. It's in here." He touched his breast pocket. "Four thousand a month since 1964. You let them land on your grandfather's strip. You never once asked what was on the planes."\n"I didn't want to know."`,
    `"That's an entry too." Lisle took out his pencil. "Not wanting to know. It goes in the same column as knowing. It always has."\n\nThe wind came up off the flats and turned the windmill, and the old man watched it turn.\n\n"Rennick's got the book," Hollister said at last. "Cal Rennick. You leave that boy's girl out of it."\n\n"I don't decide what's in the book," Lisle said. "I only read it."`
  ],
  later: [`LATER.`],
  dead: [`Nobody finds you for three days.\n\nThe buzzards find you in one.`]
};

const N = '';   // narrator
const DLG = {
  // ---------------- ACT I ----------------
  wreck: { a: { w: N, t: `The pilot is still strapped in. Dead an hour, maybe more. There's a bullet hole above his left ear, and the blood ran down before the crash, not after. He flew this thing a long way with that in him.`, n: 'b' },
    b: { w: N, t: `Behind the seats: an aluminum case, and something flat wrapped in oilcloth.`, n: 'c' },
    c: { w: N, t: `And in the salt, leading south and west toward the highway: footprints. Small. Someone walked away from this.`, c: [{ t: 'Open the case.', n: 'd' }, { t: 'Unwrap the oilcloth.', n: 'e' }] },
    e: { w: N, t: `A ledger. Calfskin, soft as an old glove. Pages of small careful handwriting. You don't read it. Not here. Not with the smoke going straight up like a signal.`, n: 'd' },
    d: { w: N, t: `Money. Banded hundreds, packed tight as bricks. More than you'll make in forty years of drilling holes for other men's water.`, c: [{ t: 'Take the case and the ledger.', n: 'take' }, { t: 'Close it. Walk back to the truck. Forget you saw anything.', n: 'leave' }] },
    leave: { w: N, t: `You stand there a long time. The wind moves the salt over the footprints, a little at a time, the way it moves over everything out here eventually.`, c: [{ t: 'Walk away.', n: null, f: () => { G.flags.walkedAway = 1; } }, { t: 'No. Take it.', n: 'take' }] },
    take: { w: N, t: `The case is heavier than it looks. Most things are.`, n: null, f: () => { G.flags.hasMoney = 1; P.cash = 1406000; addJournal('The plane', 'A twin-engine plane down on the salt flats. The pilot was shot before it crashed. I took an aluminum case of money — $1,406,000 — and a calfskin ledger. Small footprints led away toward the highway. Someone survived.'); } }
  },
  ledger: { a: { w: N, t: `That night, at the kitchen table, under the one bulb. The ledger is twenty years of a bookkeeper's careful hand. Dates. Amounts. Initials.`, n: 'b' },
    b: { w: N, t: `Shipments across the river, and money coming back the other way. And in between, the names of everyone who was paid to look somewhere else.`, n: 'c' },
    c: { w: N, t: `HOLLISTER — airstrip — 4,000/mo.\n\nYou've known Lyle Hollister since you were twelve years old. He bought you your first beer.`, n: 'd' },
    d: { w: N, t: `CUSTOMS, P. VIEJO — 1,500/mo.\nW.P. — 2,000/mo.\nFR. A. — 500/mo. "for the poor box."`, n: 'e' },
    e: { w: N, t: `W.P. There's only one W.P. in this county who wears a badge.`, n: 'f' },
    f: { w: N, t: `The last page is in a different hand. Harder. Straighter. A list of names, and every name but one has a single clean line drawn through it.`, n: 'g' },
    g: { w: N, t: `The one left is T. FERRER. Beside it, a single word.\n\nCLOSE.`, c: [{ t: 'Wrap it back in the oilcloth. Sleep with the revolver.', n: null }, { t: 'Count the money again.', n: 'h' }] },
    h: { w: N, t: `You count it twice. One million, four hundred and six thousand dollars. You don't sleep.`, n: null },
  },
  // ---------------- ACT II ----------------
  ines1: { a: { w: N, t: `The door's off the latch. Inside, the room smells like bleach and cigarettes. A young woman sits on the far bed with a pistol in both hands, pointed at the center of your chest.`, n: 'b' },
    b: { w: 'Inés', t: `Close the door. Slow.`, c: [{ t: `I'm not with them. I found the plane.`, n: 'c' }, { t: `Put that down before you hurt somebody.`, n: 'c2' }] },
    c2: { w: 'Inés', t: `Somebody already got hurt. He's still strapped into his seat out on the salt. His name was Ray. He had three kids in Fort Stockton, and he flew forty minutes with a bullet in his head because I asked him to.`, n: 'c' },
    c: { w: 'Inés', t: `Then you have the case. And the book. Tell me you took the book.`, c: [{ t: `I have it.`, n: 'd' }, { t: `What book?`, n: 'd0' }] },
    d0: { w: 'Inés', t: `Don't. You're a bad liar, and I grew up around very good ones.`, n: 'd' },
    d: { w: 'Inés', t: `My name is Inés Ferrer. My father is Tomás Ferrer. For twenty-two years he kept the books for the Garza family. Every peso. Every name on this side of the river who ever took a peso.`, n: 'e' },
    e: { w: 'Inés', t: `Last month he tried to stop. You don't stop. They took him to Santa Lucía, across the river, and they keep him alive because of that book. As long as it exists and they don't have it, he's worth something.`, n: 'f' },
    f: { w: 'Inés', t: `The men in it — your men, Americans, ranchers, police — they're afraid of it too. So they hired someone of their own. Not to find it. To close it. Everyone who's read it. Everyone it names.`, c: [{ t: `Who is he?`, n: 'g' }, { t: `Why should I care what happens to your father?`, n: 'g2' }] },
    g2: { w: 'Inés', t: `You shouldn't. But you read it, didn't you? Last night. Every page. Then you're in it now, señor. You're the newest entry.`, n: 'g' },
    g: { w: 'Inés', t: `They call him the Accountant. Lisle. I heard my father say the name once, the way you'd say the name of a sickness. He was at the airstrip when we took off. Standing at the end of the runway. He didn't run. He just raised the rifle.`, n: 'h' },
    h: { w: 'Inés', t: `I need to take the book across. Trade it for him. The bridge at Paso Viejo. I can't do it alone, and I have no car.`, c: [
      { t: `I'll get you across. When it's time.`, n: 'i1', f: () => { G.flags.promisedInes = 1; } },
      { t: `I've got a daughter in town. She comes first.`, n: 'i2' },
      { t: `I'm not getting any deeper in this.`, n: 'i3' }] },
    i1: { w: 'Inés', t: `Then go and take care of what you have to. I'll be here. Room 6. If anyone else knocks, I shoot through the door.`, n: null },
    i2: { w: 'Inés', t: `(quietly) Then go to her. Now. If he knows your truck, he knows your name. If he knows your name, he knows hers.`, n: null },
    i3: { w: 'Inés', t: `You already are. You were in it the moment you opened the case. Room 6. Come back when you understand that.`, n: null },
  },
  nora1: { a: { w: N, t: `Rosa's. The supper rush is over. Nora is behind the counter marrying the ketchup bottles, one upended into the other, the way her mother used to.`, n: 'b' },
    b: { w: 'Nora', t: `Well. Look who it is. You want coffee, or you want to stand there?`, c: [{ t: `Coffee's fine.`, n: 'c' }, { t: `I need you to leave town. Tonight.`, n: 'q' }] },
    c: { w: 'Nora', t: `(pouring) Two years, Daddy. Two years and a Christmas card with nothing in it but your name.`, c: [{ t: `I know.`, n: 'c1' }, { t: `I wasn't sure you'd want to hear from me.`, n: 'c2' }] },
    c1: { w: 'Nora', t: `No, you don't know. That's the whole thing about you. You think knowing a thing is the same as doing something about it.`, n: 'c3' },
    c2: { w: 'Nora', t: `I didn't. I still don't. But you're my daddy, and you look like hell, and you never come in here. So what is it.`, n: 'c3' },
    c3: { w: N, t: `You look at her and see her mother at nineteen. And you see yourself, which is worse.`, n: 'q' },
    q: { w: 'Nora', t: `Leave town. Why?`, c: [{ t: `I found something I shouldn't have. Bad people want it back.`, n: 't1', f: () => { G.flags.noraTruth = 1; } }, { t: `Well contract went sour. Man I owe is the type to come looking.`, n: 'l1' }] },
    l1: { w: 'Nora', t: `(a long look) You're lying. Mama used to say you get real still when you lie. Like a dog that's done something on the rug.`, c: [{ t: `Nora. Please. Just go.`, n: 'l2' }, { t: `Fine. It's money. Somebody else's.`, n: 't1', f: () => { G.flags.noraTruth = 1; } }] },
    l2: { w: 'Nora', t: `Fine. I'll go to Aunt Dee's in Odessa. Not because you asked. Because you look scared, and I have never once seen you scared.`, n: 'z' },
    t1: { w: 'Nora', t: `(setting the pot down) What did you find.`, c: [{ t: `Money. A lot of it. And a book with names in it.`, n: 't2' }] },
    t2: { w: 'Nora', t: `...You could give it back.`, c: [{ t: `It's not that kind of thing anymore.`, n: 't3' }] },
    t3: { w: 'Nora', t: `It's always that kind of thing with you. You find a hole and climb down in it so you can tell everybody how deep it goes.`, n: 't4' },
    t4: { w: 'Nora', t: `...Okay. Okay. Where do I go?`, n: 'z' },
    z: { w: 'Nora', t: `There's a bus out front of the Fill-Up. Nine-forty to Odessa. You walk me there. You don't get to just drive by.`, n: null },
  },
  pruitt1: { a: { w: N, t: `Sheriff Pruitt sits in the back booth with a cup of coffee he hasn't touched. He watches you come in the way he watches weather.`, n: 'b' },
    b: { w: 'Pruitt', t: `Cal. Somebody drove out on the salt flats yesterday. Old Ford, bald tires. You still runnin' them bald tires?`, c: [{ t: `Everybody in this county runs bald tires, Amos.`, n: 'd' }, { t: `I was out there. I saw the plane.`, n: 'c' }] },
    c: { w: 'Pruitt', t: `I figured. ...You take anything off that plane, Cal?`, c: [{ t: `Yes.`, n: 'y', f: () => { G.flags.toldPruitt = 1; } }, { t: `No.`, n: 'd2' }] },
    y: { w: 'Pruitt', t: `(a long silence) Then you ain't got long. I can put you somewhere. A cell's got thick walls.`, c: [{ t: `Not yet. There's something I've got to see through.`, n: 'e' }] },
    d2: { w: N, t: `He doesn't believe you. He doesn't push it, either.`, n: 'd' },
    d: { w: 'Pruitt', t: `Pilot was shot before he come down. Whoever done that is still around, and he ain't the kind that leaves things lyin'. You hear me? He don't leave things lyin'.`, n: 'e' },
    e: { w: 'Pruitt', t: `Wes ain't come in to work in three days. My own boy. You see him, you tell him his daddy's lookin' for him.`, n: null, f: () => { G.flags.talkedPruitt = 1; } },
  },
  wes: { a: { w: N, t: `Wes Pruitt is on his knees in the oil-stained gravel, holding his side. His badge is still pinned to his shirt. He's twenty-eight years old and he looks about twelve.`, n: 'b' },
    b: { w: 'Wes', t: `Don't. Cal — don't. I got pulled into this. I swear to God.`, c: [{ t: `Two thousand a month. W.P. It's in the book.`, n: 'c' }, { t: `Who sent you?`, n: 'd' }] },
    d: { w: 'Wes', t: `Hollister. Hollister called me. Said bring him the book and the girl and everything goes back the way it was. ...Nothing goes back, does it.`, n: 'c' },
    c: { w: 'Wes', t: `Mama's treatments. Houston. You know what that costs? Daddy's pension didn't cover the gas to get there. ...She died anyway. And I just kept takin' it. Because by then I was already the kind of man that takes it.`, c: [
      { t: `[Shoot him.]`, n: 'k', f: () => { G.flags.wesFate = 'killed'; G.flags.noraSaw = 1; } },
      { t: `Run, Wes. Don't ever come back.`, n: 'r', f: () => { G.flags.wesFate = 'fled'; } },
      { t: `You're going to your father.`, n: 'ar', f: () => { G.flags.wesFate = 'arrested'; } }] },
    k: { w: N, t: `You do it. It's quick. It doesn't feel like anything, which is the worst part.\n\nNora was watching from the window of the Fill-Up. You'll understand that later.`, n: null },
    r: { w: 'Wes', t: `...Thank you.`, n: 'r2' },
    r2: { w: N, t: `He gets up and walks west along the highway into the dark, not running, holding his side. You never see him again.`, n: null },
    ar: { w: 'Wes', t: `He'll — he'll look at me. You know that? He'll just look at me.`, n: 'ar2' },
    ar2: { w: N, t: `You cuff him to the pump island with his own cuffs. Ortega will find him on the morning rounds. So will his father.`, n: null },
  },
  nora_bye: { a: { w: 'Nora', t: ``, n: null, dyn: () => {
    if (G.flags.wesFate === 'killed') return [{ w: 'Nora', t: `I saw you. I saw your face when you did it. It didn't change, Daddy. It didn't even change.` }, { w: N, t: `She gets on the bus. She doesn't look out the window.` }];
    if (G.flags.noraTruth) return [{ w: 'Nora', t: `Call Aunt Dee's when it's over. If it's ever over.` }, { w: 'Nora', t: `I'm still mad at you. ...Be careful.` }, { w: N, t: `She hugs you, quick and hard, like she's afraid one of you will break.` }];
    return [{ w: 'Nora', t: `Whatever this is, I hope it was worth it.` }, { w: N, t: `She gets on the bus. At the last second she lifts one hand against the glass.` }];
  } } },
  // ---------------- ACT III ----------------
  law_confirm: { a: { w: 'Pruitt', t: `Cal. You look like a man carryin' something.`, c: [{ t: `[Give him the ledger.] This is everything, Amos. All of it.`, n: 'b' }, { t: `Not yet.`, n: null }] },
    b: { w: N, t: `Pruitt reads it at his desk under the green-shaded lamp. He reads all of it. It takes a long time. Once he stops on a page and doesn't turn it for almost a minute, and you know which page.`, n: 'c' },
    c: { w: 'Pruitt', t: ``, n: 'd', dyn: () => {
      if (G.flags.wesFate === 'killed') return [{ w: 'Pruitt', t: `Ortega found him by the pumps. ...Said it was a thirty-eight.` }, { w: 'Pruitt', t: `I ain't gonna ask you, Cal. I'm gonna ask you not to tell me.` }];
      if (G.flags.wesFate === 'arrested') return [{ w: 'Pruitt', t: `He's in the back. In the cell. He asked me to leave the light off so he wouldn't have to see me.` }, { w: 'Pruitt', t: `Thank you for bringin' him to me. Instead of the other thing.` }];
      return [{ w: 'Pruitt', t: `He called. From a pay phone in Van Horn. Said he was sorry. Didn't say for what. Didn't have to.` }];
    } },
    d: { w: 'Pruitt', t: `This'll burn half the county. Hollister. Customs. Father Anselmo, God help him. My boy. ...Thirty-one years. I always thought the hard part'd be catchin' 'em.`, n: 'e' },
    e: { w: N, t: `The lights go out. All of them, all at once. Out on the highway the streetlamps die one after another, east to west, like someone walking down the line.`, n: 'f' },
    f: { w: 'Pruitt', t: `(working the bolt on his rifle) That'll be your man.`, n: null, f: () => { G.flags.choice = 'law'; } },
  },
  river_confirm: { a: { w: 'Inés', t: `${''}You came back.`, c: [{ t: `It's time. Get your things.`, n: 'b' }, { t: `Not yet.`, n: null }] },
    b: { w: 'Inés', t: `I have no things. Only him. ...Thank you, Cal. Whatever happens on that bridge.`, n: null, f: () => { G.flags.choice = 'river'; } },
  },
  burn: { a: { w: N, t: `The burn barrel behind the house is rusted through at the bottom. You've burned trash in it eleven years. Bills. Her letters, once.`, c: [{ t: `Burn the ledger.`, n: 'b' }, { t: `Not yet.`, n: null }] },
    b: { w: N, t: `The calfskin curls. The careful handwriting goes brown, then white, then nothing. Twenty years of it. It burns about like anything else.`, c: [{ t: `Burn the money too.`, n: 'm', f: () => { G.flags.burnedMoney = 1; P.cash = 0; } }, { t: `Keep the money.`, n: 'k' }] },
    m: { w: N, t: `It takes most of an hour. The smoke smells like a bank lobby. When it's done there's nothing left that anyone could want from you. You'd like to believe that matters.`, n: 'z' },
    k: { w: N, t: `You put the case under the floorboards. A million dollars and change. You tell yourself it's for Nora. You've told yourself worse.`, n: 'z' },
    z: { w: N, t: `When you turn around, the porch light is off.\n\nYou left it on. You always leave it on.`, n: null, f: () => { G.flags.choice = 'ash'; } },
  },
  lisle_die: { a: { w: N, t: `Lisle sits against the ground with his legs out straight in front of him, like a child. There's a lot of blood. He has the little ledger open on his knee and he's trying to write in it, and the pencil keeps slipping.`, n: 'b' },
    b: { w: 'Lisle', t: `Rennick. You understand I have to put this somewhere. Every entry has two sides. That's all double-entry is. Something leaves one place, it arrives in another.`, c: [{ t: `What are you writing?`, n: 'c' }, { t: `It's over.`, n: 'd' }] },
    c: { w: 'Lisle', t: `Me. In the debit column. (He almost smiles.) Someone will come to collect it from you. Not today. It doesn't have to be today. Books are patient.`, n: 'd' },
    d: { w: 'Lisle', t: `You think you've balanced something. You haven't. You've only moved it.`, n: 'e' },
    e: { w: N, t: `The pencil rolls out of his hand. You don't pick it up.`, n: null },
  },
  river_trade: { a: { w: N, t: `The men at the south end of the bridge did not move during any of it. Now one of them walks forward. Gray at the temples, pressed shirt. He holds out his hand for the book.`, n: 'b' },
    b: { w: 'Ybarra', t: `Señorita Ferrer. (He thumbs the pages, then tears several out, neatly, along the spine.) These names — the Americans — are your problem, señor. Not mine. Keep them.`, n: 'c' },
    c: { w: 'Ybarra', t: `Tomás. Go with your daughter. You are no longer in the book.`, n: 'd' },
    d: { w: 'Tomás', t: `Señor... I kept those books twenty-two years. I wrote down every sin in your county in my best handwriting. And I told myself: I am only counting. I am only the one who counts.`, n: 'e' },
    e: { w: 'Inés', t: `Gracias, Cal. ...If you ever have to run, run south. There are worse places to be a stranger.`, n: 'f' },
    f: { w: N, t: `You stand on the bridge with a handful of torn pages and the river going by underneath, brown and slow and taking everything with it.`, c: [{ t: `Take the pages to Pruitt.`, n: null, f: () => { G.flags.pages = 'pruitt'; } }, { t: `Let the river have them.`, n: null, f: () => { G.flags.pages = 'river'; } }] },
  },
  // ---------------- side characters ----------------
  shop: { a: { w: 'Mr. Kael', t: ``, dyn: () => [{ w: 'Mr. Kael', t: G.stageIdx() >= 3 ? `Cal. You look like you ain't slept. What'll it be?` : `Mornin', Cal. What'll it be?` }], c: [
    { t: () => `.38 Special, box of 12 — $9`, n: 'a', f: () => { if (pay(9)) { P.ammo.r38 += 12; Sfx.tone(600, 0.05, 0.1); } } },
    { t: () => `12-gauge shells, box of 10 — $11`, n: 'a', f: () => { if (pay(11)) { P.ammo.shells += 10; Sfx.tone(600, 0.05, 0.1); } } },
    { t: () => `Gauze and tape — $4`, n: 'a', f: () => { if (pay(4)) { P.bandages++; Sfx.tone(600, 0.05, 0.1); } } },
    { t: `That's all.`, n: null }] } },
  bar: { a: { w: 'Dutch', t: ``, dyn: () => [{ w: 'Dutch', t: pick(G.stageIdx() >= 4 ? [`Fella in a gray suit was in here askin' after you. Drank a glass of water. Tipped exactly fifteen percent. I didn't like him, Cal.`, `Wes Pruitt's been drinkin' here every night this week. Pays in hundreds. Hundreds, Cal.`] : [`You look like a man about to have a long week.`, `Heard a plane went down out on the flats. Heard the Hollister boys been drivin' around like their tails is on fire.`]) }], c: [
    { t: `Whiskey. — $3`, n: 'w', f: () => { if (pay(3)) { P.hp = Math.min(P.maxhp, P.hp + 25); } } },
    { t: `Nothing. Just passing through.`, n: null }] },
    w: { w: 'Dutch', t: `(pours) On the house would be nice, but it ain't.`, n: null } },
  ruby1: { a: { w: 'Ruby', t: `Cal. Cal, wait. A man come in last night. Gray suit. He asked about your truck. ...I told him. I'm sorry. He had a way of askin'.`, c: [{ t: `It's alright, Ruby.`, n: 'b' }, { t: `You should've kept your mouth shut.`, n: 'c' }] },
    b: { w: 'Ruby', t: `It ain't. I know it ain't. He wrote my name in a little book and then he drew a line through it, and I been sick to my stomach ever since.`, n: null, f: () => { G.flags.rubyTalked = 1; } },
    c: { w: 'Ruby', t: `(her eyes fill) I know. I know I should've. You weren't there, Cal. You didn't see how he looks at you. Like you're already a number he's done the math on.`, n: null, f: () => { G.flags.rubyTalked = 1; } } },
  priest: { a: { w: 'Father Anselmo', t: `Cal Rennick. I haven't seen you in this church since your mother's funeral.`, c: [
    { t: `I want to confess something.`, n: 'c1' },
    { t: `"Five hundred a month, for the poor box." It's in a ledger, Father.`, n: 'c2', if: () => G.flags.hasMoney && !G.flags.walkedAway },
    { t: `Just passing through.`, n: null }] },
    c1: { w: 'Father Anselmo', t: `Then kneel, or don't. God doesn't care about knees. What have you done?`, c: [{ t: `I took something that wasn't mine.`, n: 'c1b' }, { t: `Nothing yet. I think I'm going to.`, n: 'c1c' }] },
    c1b: { w: 'Father Anselmo', t: `Then give it back. ...You can't. I see. That's usually how it is. The thing we take changes shape in our hands until there's no one left to give it back to.`, n: null },
    c1c: { w: 'Father Anselmo', t: `Then this isn't confession, it's a warning. I'll take it as one. Pray for the other man too, Cal, whoever he is. It's harder than praying for yourself, and it's the only kind that counts.`, n: null },
    c2: { w: 'Father Anselmo', t: `(a long pause) ...Yes. It went to the people who crossed. Blankets. Water. A doctor across the river for the ones who came over the mountains in July. I knew where it came from. I told myself the money didn't know. Money doesn't know anything, Cal. That's what makes it so useful to the rest of us.`, c: [{ t: `Is it still a sin, if it did good?`, n: 'c3' }] },
    c3: { w: 'Father Anselmo', t: `Everything I've ever done has been both. I expect when I'm judged it'll take a very long time.`, n: null } },
  hollister1: { a: { w: 'Lyle Hollister', t: `Cal. Heard there was a plane.`, c: [
    { t: `Your name's in a book, Lyle. Four thousand a month.`, n: 'b', if: () => G.flags.hasMoney && G.stageIdx() >= 3 },
    { t: `Just driving by.`, n: 'c' }] },
    b: { w: 'Lyle Hollister', t: `(he doesn't look at you) Lot of names in a lot of books. My granddaddy cleared this land with a mule and a Bible. I kept it with whatever I had to. Go home, son. Go home and lock the door.`, n: null },
    c: { w: 'Lyle Hollister', t: `Then keep drivin'. It's a free country. Mostly.`, n: null } },
  clerk: { a: { w: 'Motel clerk', t: ``, dyn: () => [{ w: 'Motel clerk', t: G.stageIdx() >= 3 ? `Room 6 paid cash for the week. Real quiet. Real pretty. Room 2's paid up too, but he ain't been back since Tuesday. Wrote "accounting" in the book under purpose of visit. Who writes that?` : `Help you?` }], n: null } },
};

// ---------- lore ----------
const LORE = [
  { id: 'tags', x: 1468, y: 1760, title: 'Dog tags', text: `RENNICK, DALE A. — O POS — CATHOLIC.\n\nYour brother. Quang Tri Province, 1968. They sent the tags home in an envelope with a letter that said he was brave. Dale was a lot of things. Brave wasn't the one you'd have picked. You keep them in the kitchen drawer with the rubber bands and the dead batteries, which is either an insult or the most honest place you could think of.` },
  { id: 'initials', x: 1700, y: 1548, title: 'Carved initials', text: `Cut into the windmill's tower leg: C.R. + J.M. 1961.\n\nYou were seventeen. June was sixteen. You'd drilled this well with your father the summer before. It was the first time you understood that there's water under everything out here if you go deep enough — and that it costs you, every time.` },
  { id: 'wallet', x: 6650, y: 1340, title: `Pilot's wallet`, text: `RAY DUNAVANT, Fort Stockton. Forty-one dollars. A photograph of three kids on a trampoline, all of them in the air at once, nobody touching the ground.`, cond: () => G.stageIdx() >= 1 },
  { id: 'grave', x: 4335, y: 3340, title: 'A grave', text: `MARTHA ELLEN PRUITT. 1921–1981. "SHE KEPT THE LIGHT ON."\n\nSomeone's been bringing fresh flowers. Desert marigolds. They don't last a day in this heat. Someone brings them anyway.` },
  { id: 'rosary', x: 4720, y: 7170, title: 'Left in the reeds', text: `A child's sneaker, one only, and a plastic rosary tangled in the reeds.\n\nThe river here is waist deep and slow. People cross it every night. Some of them leave things behind on purpose, to lighten the load. Some of them don't.` },
  { id: 'miner', x: 1300, y: 5880, title: 'A board above the shaft', text: `Pencil on a board, nailed above the shaft:\n\nESPERANZA No. 2 — CLOSED 1931 — 14 MEN.\n\nBelow, smaller, in a different hand: "they were still knocking on the third day."` },
  { id: 'register', x: 6465, y: 3130, title: 'Motel register', text: `Starlite Motor Court. Sept. 12:\n\n"L. LISLE — Rm 2 — cash — Purpose of visit: ACCOUNTING."\n\nThe clerk has drawn a little smiling face beside it.`, cond: () => G.stageIdx() >= 3 },
  { id: 'page', x: 2880, y: 4640, title: 'A torn ledger page', text: `Left on the porch rail under a stone. Columns, neat as fence posts.\n\nAt the top: "ALL DEBTS ARE REAL. THE ONLY QUESTION IS WHETHER YOU KNOW YOU OWE THEM."\n\nBelow it, one name. HOLLISTER, L. A line through it.`, cond: () => G.flags.hollisterDead },
  { id: 'cot', x: 5040, y: 7660, title: 'Cantina wall', text: `Photographs tacked to the adobe, dozens of them, curling in the heat. Young men, mostly. Some women. Under each one, a name and a date and the word "norte."\n\nNobody has written anything under any of them after that.` },
];

// ---------- stages ----------
const STAGE_ORDER = ['wake', 'smoke', 'home', 'motel', 'diner', 'bus', 'decision', 'river', 'finale', 'end'];
const STAGES = {
  wake: {
    obj: 'Check the windmill in the north pasture.', targets: () => [LOCS.windmill],
    update() {
      if (!G.flags.sawSmoke && near(LOCS.windmill, 95)) {
        G.flags.sawSmoke = 1;
        say(`Pump rod's fine. Tank's half full. Same as yesterday.`, 4);
        later(4.3, () => say(`Then you see it. Smoke. Far east over the salt flats — thin and black, straight up in the still air.`, 6));
        later(10.5, () => { setStage('smoke'); say(`The truck's by the house. [E] to drive.`, 5); });
      }
    }
  },
  smoke: {
    obj: 'Drive east to the salt flats. Find out what is burning.', targets: () => [LOCS.crash],
    enter() { G.flags.wreckBurning = 1; },
    update() { if (!G.flags.sawWreck && near(LOCS.crash, 480)) { G.flags.sawWreck = 1; say(`A plane. Twin engine. It came in long and flat and tore itself open on the salt.`, 5); } }
  },
  home: {
    obj: `Get home. Don't be seen.`, targets: () => [LOCS.home],
    enter() {
      later(6, () => {
        if (G.stage !== 'home') return;
        say(`Dust on the south horizon. Two trucks, coming fast across the flats.`, 4);
        for (let i = 0; i < 3; i++) { const e = addEnemy('gunman', 6450 + i * 90, 2050 + rand(-40, 40), { alert: 1 }); e.lastX = LOCS.crash.x; e.lastY = LOCS.crash.y; }
      });
    },
    update() {
      if (!G.flags.ledgerRead && near(LOCS.home, 75) && !P.inTruck) {
        G.flags.ledgerRead = 1;
        ents = ents.filter(e => e.kind !== 'enemy');
        talk('ledger', () => {
          addJournal('The ledger', 'Twenty years of payoffs. Hollister\'s airstrip. Customs at Paso Viejo. "W.P." — Wes Pruitt, the sheriff\'s son. Father Anselmo. The last page is in another hand: names crossed out, all but one. T. FERRER — "CLOSE."');
          G.time = 23.8;
          card('ruby', () => { G.day = 2; G.time = 6.5; G.flags.wreckBurning = 0; addHeat(30); setStage('motel'); say('The footprints went toward the highway. Someone walked away from that plane.', 5); });
        });
      }
    }
  },
  motel: { obj: 'Someone walked away from the plane. Try the Starlite Motor Court on Hwy 90.', targets: () => [LOCS.room6] },
  diner: {
    obj: `Nora works the counter at Rosa's in Cuervo. If he knows your truck, he knows your name. Get to her.`, targets: () => [LOCS.diner],
  },
  bus: {
    obj: 'Walk Nora to the bus stop out front of the Fill-Up. The 9:40 to Odessa.', targets: () => [LOCS.busstop],
    update() {
      const f = G.flags, nora = getEnt('nora');
      if (!f.ambush && near(LOCS.busstop, 120) && nora && dist(nora.x, nora.y, P.x, P.y) < 220 && !P.inTruck) {
        f.ambush = 1;
        say('Headlights on the highway, west. Coming slow. No bus rides that low.', 4);
        nora.follow = false; nora.goto = { x: BLD.fillup.x + 60, y: BLD.fillup.y + 30, s: 170 };
        removeEnt('pruitt');
        later(2.5, () => {
          const w = addEnemy('wes', 3320, 3000, { alert: 1 });
          w.onDeath = () => { if (!G.flags.wesFate) { G.flags.wesFate = 'killed'; G.flags.noraSaw = 1; } };
          for (let i = 0; i < 3; i++) addEnemy('gunman', 3260 - i * 50, 2960 + i * 40, { alert: 1 });
          checkpointSave();
        });
        G.objOverride = 'Survive.';
      }
      if (f.ambush && !f.wesDone) {
        const gunmen = ents.filter(e => e.alive && e.type === 'gunman').length;
        const wes = ents.find(e => e.id === 'wes');
        if (wes && gunmen === 0 && (wes.surrendered || !wes.alive)) {
          if (!wes.alive) { f.wesDone = 1; G.objOverride = null; later(2, startBus); }
          else G.objOverride = 'Wes Pruitt is on his knees by the pumps. Go to him.';
        }
      }
    },
    targetsDyn() { const w = ents.find(e => e.id === 'wes' && e.alive && e.surrendered); return w ? [w] : null; }
  },
  decision: {
    obj: 'You hold the ledger. Three ways this ends: the law, the river, or the fire.',
    targets: () => [{ ...LOCS.sheriff, label: 'The law' }, { ...LOCS.room6, label: 'The river' }, { ...LOCS.burn, label: 'The fire' }],
    enter() { addHeat(40); },
  },
  river: {
    obj: 'Drive Inés south on FM 2627 to the bridge at Paso Viejo.', targets: () => [LOCS.bridge],
    update() {
      const f = G.flags, ines = getEnt('ines');
      if (!f.atBridge && near({ x: 5200, y: 7050 }, 170) && !P.inTruck && ines && !ines.hidden) {
        f.atBridge = 1; G.objOverride = 'Walk her across. Slowly.';
        addNPC('ybarra', 5200, 7400, { a: -Math.PI / 2, armed: true, gun: 'rifle' });
        addNPC('tomas', 5215, 7440, { a: -Math.PI / 2 });
        addNPC('guard', 5170, 7420, { body: '#3a3a3a', skin: '#b07a50', hat: '#2a2a2a', armed: true, gun: 'rifle', a: -Math.PI / 2, name: 'Garza man' });
        addNPC('guard2', 5235, 7415, { body: '#4a3a2a', skin: '#c08860', hair: '#111', armed: true, gun: 'rifle', a: -Math.PI / 2, name: 'Garza man' });
        say('Men at the far end. Four of them. One of them old and thin, with his hands tied in front of him.', 5);
      }
      if (f.atBridge && !f.bridgeAmbush && P.y > riverY(5200) - 20) {
        f.bridgeAmbush = 1;
        if (ines) { ines.follow = false; ines.goto = { x: 5205, y: riverY(5200) - 10 }; }
        say('Behind you, on the American side — a car door. Then footsteps. Unhurried.', 5);
        later(1.5, () => startFinale('river'));
      }
    }
  },
  finale: {
    obj: 'Kill Lisle.', targets: () => { const l = getEnt('lisle'); return l ? [l] : []; },
    update() {
      if (G.flags.lisleDead && !G.flags.lisleTalked) {
        G.flags.lisleTalked = 1;
        later(1.8, () => talk('lisle_die', () => {
          if (G.flags.choice === 'river') talk('river_trade', () => ending('river'));
          else ending(G.flags.choice);
        }));
      }
    }
  },
  end: { obj: '', targets: () => [] },
};

function startBus() {
  G.objOverride = 'The bus.';
  G.bus = { x: 2500, y: 3016, v: 190, st: 'in' };
}
function updateBus(dt) {
  const b = G.bus; if (!b) return;
  if (b.st === 'in') { b.x += b.v * dt; if (b.x > 3700) b.v = Math.max(20, b.v - 160 * dt); if (b.x >= 3850) { b.st = 'wait'; b.v = 0; const n = getEnt('nora'); if (n) n.goto = { x: 3850, y: 3045, s: 110, cb: () => talk('nora_bye', () => { removeEnt('nora'); b.st = 'out'; }) }; else b.st = 'out'; } }
  else if (b.st === 'out') {
    b.v = Math.min(260, b.v + 60 * dt); b.x += b.v * dt;
    if (b.x > 5600) {
      G.bus = null; G.objOverride = null;
      card('hollister', () => { G.flags.hollisterDead = 1; removeEnt('hollister'); G.time = 7.2; G.day++; setStage('decision'); addJournal('The bus', describeBus()); });
    }
  }
}
function describeBus() {
  const f = G.flags;
  return 'Nora is on the 9:40 to Odessa. ' + (f.wesFate === 'killed' ? 'I killed Wes Pruitt by the pumps. Nora saw.' : f.wesFate === 'fled' ? 'I let Wes Pruitt walk away into the dark.' : 'I cuffed Wes Pruitt to the pump island for his father to find.') + ' Lisle is still out there. Hollister, I think, is not.';
}
function startFinale(kind) {
  ents = ents.filter(e => e.id !== 'lisle');
  G.finale = kind; G.objOverride = null;
  if (kind !== 'river' && G.time > 5.5 && G.time < 20.5) G.time = 21.3;
  if (kind === 'river' && G.time > 7.5 && G.time < 18) G.time = 5.6;
  setStage('finale');
  let lx, ly, extra = [];
  if (kind === 'law') {
    G.flags.lightsOut = 1;
    lx = 5150; ly = 2990;
    extra = [[5050, 2900], [5080, 3080], [3500, 2930]];
    const pr = getEnt('pruitt'); if (pr) { ents = ents.filter(e => e !== pr); }
    const al = addAlly('pruitt', LOCS.sheriff.x + 20, LOCS.sheriff.y + 20);
    al.name = 'Sheriff Pruitt';
    for (const e of ents) if (e.kind === 'civ') { e.hidden = true; }
  } else if (kind === 'ash') {
    const hd = doorPos(BLD.home, 26); lx = hd.x; ly = hd.y;
    extra = [[1700, 2350], [1760, 2380]];
  } else if (kind === 'river') {
    lx = 5200; ly = 6880; extra = [[5140, 6930], [5260, 6930]];
  }
  const L = addEnemy('lisle', lx, ly, { alert: 1 });
  L.onDeath = () => { G.flags.lisleDead = 1; };
  for (const [x, y] of extra) addEnemy('gunman', x, y, { alert: 1 });
  say(kind === 'ash' ? 'The screen door opens. A man in a gray suit steps out onto your porch like he lives there.' : kind === 'law' ? 'A figure walks down the center line of the highway in the dark. Gray suit. Rifle held low.' : 'A man in a gray suit, walking down the center of the bridge road. He raises the rifle.', 5);
  checkpointSave();
}

// ---------- endings ----------
function ending(kind) {
  const f = G.flags, P_ = [];
  let title = '';
  const wes = f.wesFate === 'killed' ? `Wes Pruitt was buried next to his mother. His father never asked how it happened, and you never told him, and that silence sat between you every evening like a third man.`
    : f.wesFate === 'arrested' ? `Wes Pruitt testified. He did four years in Huntsville. When he got out he went to work at a feed store in Fort Davis and drove down every Sunday to sit with his father, and mostly they didn't talk, which in that family was a kind of love.`
      : `Wes Pruitt was never seen in the county again. Some said Mexico. Some said Alaska. His father kept his room the way it was.`;
  const nora = f.noraSaw ? `Nora didn't write. Not for years. When she finally did, it was a single line: I know what you are now. I'm trying to forgive it.`
    : f.noraTruth ? `Nora wrote from Odessa every month. Short letters. She'd gone back to school. At the bottom of every one she wrote: Still mad. Still your daughter.`
      : `Nora called at Christmas. She never asked what happened that September and you never told her, and that was the shape your love took — two people careful not to touch the bruise.`;
  const inno = G.innocents > 0 ? `And there was the other thing. The ${G.innocents === 1 ? 'one person' : G.innocents + ' people'} in this county who weren't in any book at all. You don't remember their faces. You remember that you don't.` : '';
  if (kind === 'walked') {
    title = 'THE MAN WHO WALKED AWAY';
    P_.push(`You drove home the long way, along the fence line, and you didn't turn on the radio.`,
      `Three days later Sheriff Pruitt found the plane. The case was gone by then. Someone else had driven out to the flats — a roughneck from past the county line, you heard later. They found his truck in a bar ditch a month after, with the doors standing open.`,
      `You never told anyone. You drilled wells. You went to Nora's wedding in Odessa and stood in the back. You lived a long time, and some nights you'd wake thinking about the footprints walking away from that plane, and who they belonged to, and whether they made it anywhere.`,
      `Some men are smart enough to leave a thing lying. It doesn't make them good. It only makes them old.`);
  } else if (kind === 'law') {
    title = 'THE WEIGHT OF A NAME';
    P_.push(`The ledger went to Austin, and then to the federal people, and then for a long time it didn't seem to go anywhere at all.`,
      `They found Lyle Hollister on his porch with his rifle across his knees. Two customs officers at Paso Viejo resigned the same week. Father Anselmo said one last Mass and drove north to a monastery in New Mexico and was not heard from again.`,
      wes,
      `Amos Pruitt did not run for re-election. He spent his last years on his porch, and some evenings you'd drive over and the two of you would sit without talking and watch the light go off the mountains. Once he said, "I always thought it'd be enough to be decent. It ain't enough. It's just what you owe."`,
      nora, inno);
  } else if (kind === 'river') {
    title = 'ACROSS';
    P_.push(`Inés and her father walked south into Santa Lucía and up into the hills, and you watched until the dust closed behind them.`,
      f.pages === 'pruitt' ? `You gave the torn pages to Amos Pruitt. He read them at his kitchen table and then put them in his coat and wore that coat to Austin. It took two years. It cost him his son and his badge. He said it was the cheapest thing he ever bought.` : `You let the river have the torn pages. They went under the bridge white and came out the other side brown, and then they didn't come out at all. Hollister's name went with them, and Wes Pruitt's, and the priest's. Nobody was ever charged with anything.`,
      wes, nora,
      `You kept the money. Most of it is still in the ground under the windmill. You never heard from Inés again, except once: a postcard from Zacatecas with no return address and two words on the back. Seguimos aquí. We're still here.`, inno);
  } else if (kind === 'ash') {
    title = 'ASH';
    P_.push(`Nobody ever proved anything. Without the ledger there was nothing to prove.`,
      `The girl in Room 6 checked out of the Starlite the next morning. Nobody knew where she went. Her father was not seen again on either side of the river. You burned the only thing that was keeping him alive, and you knew it when you struck the match.`,
      wes, nora,
      f.burnedMoney ? `You went back to drilling wells. Some days the ground gave water and some days it didn't, and you stopped believing that had anything to do with you.` : `The money stayed under the floor. You never spent more than a few hundred of it. You'd lie awake knowing it was down there under you, like a second heartbeat. Lisle had been right about one thing. Nothing balances. It only moves.`,
      inno);
  } else if (kind === 'paid') {
    title = 'PAID IN FULL';
    P_.push(`They found you three days later. The buzzards found you first.`,
      `The ledger was never recovered. Somewhere a man in a gray suit drew one careful line through a name and turned the page to the next.`,
      `Amos Pruitt came to the funeral. So did Nora. She stood in the back, the way you used to.`);
  }
  G.stage = 'end'; G.state = 'ending';
  if (kind !== 'paid') { try { localStorage.setItem('caliche_ended_' + kind, '1'); } catch (e) { } }
  showEnding(title, P_.filter(Boolean), kind);
}
