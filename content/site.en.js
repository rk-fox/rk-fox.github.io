// English version of the site text (tools, institutional pages and guides).
// Translated from content/site.js (Portuguese, the original). Same structure and same paths;
// the English pages live under /en (for example /en/farm).
// When the Portuguese text changes, update this file too.

import { SITE } from './site.js';
import { leagueCapLines } from './ligas.js';

export { SITE };

const DESTAQUE_LIGA = {
    type: 'note',
    title: 'Heads up: more power is not always more earnings',
    text: 'Each league splits the rewards only among its own players. If a trade takes your power above the cap of your division, you move up to a division with more power in the network, and your share of each block can shrink. Before you go past a cap, compare how much a player at the top of your league earns with how much a player at the bottom of the next league earns: you can gain power and end up with a worse farm.',
};

const AVISO_INDEPENDENTE =
    'RK FOX is an independent project made by players. It has no official connection with RollerCoin. The numbers in the tools are estimates: always check the final values inside the game before you buy, sell or trade any item.';

// ---------------------------------------------------------------------------
// Home page
// ---------------------------------------------------------------------------
export const home = {
    path: '/',
    title: 'RK FOX: tools and guides for RollerCoin',
    description:
        'Calculators, planners and guides for RollerCoin players: earnings per coin, miner efficiency, room organization and events.',
    heading: 'Tools and guides for RollerCoin',
    blocks: [
        {
            type: 'p',
            text: 'RK FOX brings together free tools for RollerCoin players who want to make decisions with numbers instead of guesses. You enter your profile name and the tools fetch the public data of your account, such as miner power, bonus and league, to calculate what matters: how much you earn in each coin, whether a miner trade pays off and what the best way to set up your room is.',
        },
        { type: 'h2', text: 'What you will find here' },
        {
            type: 'ul',
            items: [
                'Room Organizer: imports your room and inventory, simulates trades and shows the real power and the bonus updated instantly.',
                'Efficiency Calculator: shows how much RLT you pay for each EH/s of power gained in a trade.',
                'Room Planner: lists the miners that weigh the least in your total power and simulates replacements.',
                'Farm Calculator: estimates how much you receive per block, per day and per month in each coin of your league.',
                'Burn Planner: adds up the points each miner is worth in a burn event.',
                'Community Ranking: tracks the power growth of community members month by month.',
                'Hamster Showcase: every expedition hamster with stats, explained skills and sets.',
                'Hamster Manager: tracks the expeditions, Freon and rest of your hamsters and alerts you when each one is back.',
            ],
        },
        { type: 'h2', text: 'How to start' },
        {
            type: 'p',
            text: 'Almost every tool asks for your RollerCoin profile name, which is the part of the profile address that comes after /p/. No password or login is needed: the site only reads information that is already public on the profile. If you are new to the game, start with the guides, which explain in simple language how the bonus multiplies your power and how the earnings per block are calculated.',
        },
        {
            type: 'links',
            items: [
                { label: 'See all guides', to: '/guias' },
                { label: 'About RK FOX', to: '/sobre' },
            ],
        },
        { type: 'p', text: AVISO_INDEPENDENTE },
    ],
};

// ---------------------------------------------------------------------------
// Tools: text shown below each tool
// ---------------------------------------------------------------------------
export const tools = [
    {
        path: '/organizer',
        name: 'Room Organizer',
        title: 'RollerCoin Room Organizer: simulate trades and see the real power | RK FOX',
        description:
            'Import your RollerCoin room and inventory, simulate miner trades and instantly see the account raw power, bonus and real power.',
        heading: 'RollerCoin Room Organizer',
        guideHeading: 'How to use the Room Organizer',
        blocks: [
            {
                type: 'p',
                text: 'The Room Organizer puts, on a single screen, the miners that are in your room and the ones stored in your inventory. From there you remove and place machines, and the tool instantly recalculates the raw power (the sum of the machines), the raw bonus (miners plus sets) and the real power, which is the power with the bonus applied. That way you see the effect of a change before touching your real account.',
            },
            { type: 'h2', text: 'Step by step' },
            {
                type: 'ol',
                items: [
                    'Type your RollerCoin profile name (or the full link) and load the data. The tool fetches the room and the power of the account.',
                    'In RollerCoin, open Storage > Inventory > Miners, select all the text on the page (Ctrl + A), copy it and paste it into the inventory field. The tool recognizes each miner, the merge level and the bonus.',
                    'Check the "Set/Exchange Bonus (%)" and "Racks Power" fields at the top. They are not used in the calculations. If they turn red, hover over them to see what to do.',
                    'Move miners between the room, the inventory and the discard area. The power, bonus and real power indicators change with each move.',
                    'If you want, use the automatic optimization with a power cap, to build the best possible room without going over a limit.',
                    'When you are done, export the spreadsheet: it shows what to remove, what to place, in which rack, and the power the room should have after each swap. The text report is still available.',
                ],
            },
            { type: 'h2', text: 'Filters and sorting' },
            {
                type: 'p',
                text: 'The lists can be filtered by size (1 or 2 cells), by tradability (miners that can or cannot be sold on the marketplace) and by presence (only duplicates, only unique ones, only the ones already in the room). You can also sort by raw power, bonus, impact on power or name. This helps, for example, to find duplicates that cannot be sold and only take up space in the inventory.',
            },
            { type: 'h2', text: 'Power cap and leagues' },
            {
                type: 'p',
                text: 'The cap field is for those who want to stay below a power value, for example to remain in a league. With the field blank, the room is filled using all available cells. With a value, the setup stops at the best composition that does not exceed that cap. There are shortcuts with the league caps to fill in the field faster.',
            },
            { type: 'h2', text: 'Things to check before trusting the result' },
            {
                type: 'ul',
                items: [
                    'The tool is in an experimental phase. Always check the final numbers in RollerCoin.',
                    'The racks bonus is not included in the calculation, but it counts towards the league. Remove the racks with a bonus before optimizing.',
                    'The set bonus is not included either and counts towards the league: make sure there is no active set. The exchange bonus does not count towards the league.',
                    'Freon, hamster, games and temporary power are separated automatically: they appear in "Total account power", with the projection for the new room, but are not used in the optimization.',
                ],
            },
            {
                type: 'faq',
                items: [
                    {
                        q: 'Do I need to enter a password or log in?',
                        a: 'No. The tool only uses the public profile name and the inventory text you paste yourself. The pasted text is processed in your browser.',
                    },
                    {
                        q: 'What is the difference between raw power and real power?',
                        a: 'Raw power is the sum of the power of the machines. Real power is that value multiplied by the total bonus. A machine with a high bonus can be worth more than its own power suggests, because its bonus increases all the others.',
                    },
                    {
                        q: 'Why does a miner show a "not cataloged" warning?',
                        a: 'It is a machine that is not yet in the reference spreadsheet used by the site. The level is identified from the inventory text and the bonus is kept, but it is worth checking the values in the game.',
                    },
                ],
            },
        ],
    },
    {
        path: '/efficiency',
        name: 'Efficiency Calculator',
        title: 'RollerCoin Efficiency Calculator: is it worth trading the miner? | RK FOX',
        description:
            'Simulate selling one miner and buying another in RollerCoin and see how much RLT you pay for each EH/s of power gained, with the verdict: excellent, ok or expensive.',
        heading: 'RollerCoin Efficiency Calculator',
        guideHeading: 'How to use the Efficiency Calculator',
        blocks: [
            {
                type: 'p',
                text: 'Before spending RLT on a trade, it is worth knowing how much power you actually gain. The Efficiency Calculator loads the current power and bonus of your account, simulates one miner leaving and another coming in, and calculates the cost of each EH/s the trade adds to your total power. At the end, it rates the trade as excellent, ok or expensive.',
            },
            { type: 'h2', text: 'Step by step' },
            {
                type: 'ol',
                items: [
                    'Type your profile name (the part of the link after /p/) and click Load Data. The base power, the current bonus, the power that comes from the bonus and the total power appear.',
                    'Under "What you will lose", enter the power (in PH/s) and the bonus (in %) of the miner that will leave. If the trade does not remove anything from the room, leave it at zero.',
                    'Under "What you will gain", enter the power and the bonus of the miner that will come in.',
                    'Enter the net cost of the operation in RLT, that is, the purchase price minus what you receive from the sale.',
                    'Calculate and see the new total power, the change in power and the cost per EH/s.',
                ],
            },
            { type: 'h2', text: 'How the calculation works' },
            {
                type: 'p',
                text: 'The total power is the base power multiplied by (1 + bonus). The calculator subtracts the power and the bonus of the miner that leaves, adds those of the miner that comes in and recalculates the total. The difference between the new total and the old one is the real gain of the trade. The cost per EH/s is the cost in RLT divided by that gain. It also shows the cost per PH/s of the purchased miner itself, already with its bonus.',
            },
            {
                type: 'p',
                text: 'The rating uses these RK FOX reference ranges: up to 1.30 RLT per EH/s gained is excellent, up to 2.10 is ok and above that is expensive. They are references to compare trades with each other, not a game rule.',
            },
            { type: 'h2', text: 'Example' },
            {
                type: 'p',
                text: 'Imagine an account with 10 PH/s of base power and 150% bonus. The total power is 10 × 2.5 = 25 PH/s. If you sell a 1 PH/s miner with a 5% bonus, what remains is 9 PH/s with 145% bonus, or 22.05 PH/s. The account lost 2.95 PH/s, almost three times the power of the machine. That is why looking only at the miner power is misleading: its bonus multiplies all the other machines.',
            },
            {
                type: 'faq',
                items: [
                    {
                        q: 'Can I simulate just a purchase, without selling anything?',
                        a: 'Yes. Leave the sale fields at zero and enter only the miner that comes in and the cost.',
                    },
                    {
                        q: 'Why did the power gain come out negative?',
                        a: 'It happens when the miner that leaves weighs more in the total, usually because of its bonus, than the one that comes in. In that case the trade reduces your power and the cost per EH/s is not calculated.',
                    },
                    {
                        q: 'Is my profile data saved?',
                        a: 'No. The calculator fetches the public power and bonus of the profile on each query and does the math in your browser.',
                    },
                ],
            },
        ],
    },
    {
        path: '/whale',
        name: 'Room Planner',
        title: 'RollerCoin Room Planner: which miner to remove from the room | RK FOX',
        description:
            'Find out which miners in your RollerCoin room have the smallest impact on the total power, considering bonus and sets, and simulate replacements before trading.',
        heading: 'RollerCoin Room Planner',
        guideHeading: 'How to use the Room Planner',
        blocks: [
            {
                type: 'p',
                text: 'When the room is full, each new machine forces you to remove another one. The Room Planner calculates, for each miner in your room, how much total power the account would lose if it left, already taking into account the machine bonus and the set bonuses. With that it builds lists of the 10 miners that weigh the least and the ones that weigh the most, and lets you simulate the trade for any miner in the catalog.',
            },
            { type: 'h2', text: 'Step by step' },
            {
                type: 'ol',
                items: [
                    'Type the profile name (the part of the link after /p/) and search. The tool loads the room, the power and the bonus of the account.',
                    'Choose the list criterion: lowest efficiency, highest efficiency, more power with less bonus or more bonus with less power.',
                    'If you want, filter by miner size (1 or 2 cells) and by market (tradable, non-tradable or both).',
                    'Click a miner in the list to see the total impact, whether it is part of a set, whether it is a duplicate and the set bonus involved.',
                    'In the simulator, search for the miner that would take its place, choose the level and see the final impact of the trade.',
                ],
            },
            { type: 'h2', text: 'What the impact is' },
            {
                type: 'p',
                text: 'The impact is the difference between the total power of the account without that miner and the current total power. It adds up three effects: the machine power, the bonus it gives to the whole room and, if applicable, the set bonus that disappears when the set is broken. A small impact indicates a good candidate to leave. A large impact indicates a machine that holds a good part of your power.',
            },
            { type: 'h2', text: 'Tip' },
            {
                type: 'p',
                text: 'When you remove a miner with a high bonus, the loss can be greater than the raw gain of the new miner. That is why, before buying, simulate the exact trade: the machine that leaves, the machine that comes in and the level of each one.',
            },
            {
                type: 'faq',
                items: [
                    {
                        q: 'What do tradable and non-tradable mean?',
                        a: 'Tradable is the miner that can be sold on the marketplace. Non-tradable is the one that cannot. The information comes from the reference spreadsheet used by the site.',
                    },
                    {
                        q: 'Does the planner take sets into account?',
                        a: 'Yes. When a miner is part of a complete set, the impact includes the set bonus that would be lost by removing it from the room.',
                    },
                    {
                        q: "Can I use it with another player's profile?",
                        a: 'Yes, as long as the profile is public. The tool only reads data that already appears on the profile.',
                    },
                ],
            },
        ],
    },
    {
        path: '/farm',
        name: 'Farm Calculator',
        title: 'RollerCoin Farm Calculator: earnings per block, day and month | RK FOX',
        description:
            'See how much you earn per block, per day and per month in each coin of your RollerCoin league, with values in dollars and Brazilian reais and the time until the minimum withdrawal.',
        heading: 'RollerCoin Farm Calculator',
        guideHeading: 'How to use the Farm Calculator',
        blocks: [
            {
                type: 'p',
                text: 'The Farm Calculator estimates how much your power yields in each coin available in your league. It fetches your current power, the network power, the reward and the block duration of each coin, and shows the earnings per block, per day and per month, in the coin, in dollars and in Brazilian reais. It also calculates how many days are left to reach the minimum withdrawal of each coin.',
            },
            { type: 'h2', text: 'Step by step' },
            {
                type: 'ol',
                items: [
                    'Type your RollerCoin profile name and calculate.',
                    'The table shows each coin of your league with the block time, the block reward and your share.',
                    'Compare the dollar and real columns to see which coin yields more per day.',
                    'Check the withdrawal column to know in how many days you reach the minimum withdrawal of each coin.',
                    'Use the option to force 10-minute blocks if you want to compare the coins with the same block duration.',
                ],
            },
            { type: 'h2', text: 'How the earnings are calculated' },
            {
                type: 'p',
                text: 'Your share in each block is proportional to your power: your power divided by the sum of the network power and yours, multiplied by the block reward. The daily earnings are the share per block times the number of blocks that fit in 24 hours (86,400 seconds divided by the block duration). The monthly earnings consider 30 days. The prices in dollars and reais come from CoinGecko and are updated twice a day.',
            },
            {
                type: 'p',
                text: 'The tool highlights the coin with the highest earnings in dollars per day and, among the coins that can be withdrawn, the one that yields the most. In-game coins, such as RLT and RST, have no withdrawal column.',
            },
            {
                type: 'faq',
                items: [
                    {
                        q: 'Why do the values change from one query to another?',
                        a: 'The network power changes all the time, because other players join and leave the mining of each coin. Coin prices also vary. Each calculation uses the data from the day of the query.',
                    },
                    {
                        q: 'Why do different coins appear for each person?',
                        a: "The available coins depend on the player's league. The calculator shows the coins of the league of the profile queried.",
                    },
                    {
                        q: 'Is the value in reais what I will receive?',
                        a: 'It is an estimate with the current price. The final value depends on the price at the time of the withdrawal and on the RollerCoin withdrawal rules and fees.',
                    },
                ],
            },
        ],
    },
    {
        path: '/burn',
        name: 'Burn Planner',
        title: 'RollerCoin Burn Planner: event points per miner | RK FOX',
        description:
            'Calculate how many points each miner in your room and inventory is worth in a RollerCoin burn event and build the selection with the most points.',
        heading: 'RollerCoin Burn Planner',
        guideHeading: 'How to use the Burn Planner',
        blocks: [
            {
                type: 'p',
                text: 'In burn events, each miner you hand in is worth points according to its power and bonus. The Burn Planner calculates the points of each machine in your room and inventory, separates the ones that can and cannot be sold on the marketplace and adds up the points of the selection you build.',
            },
            { type: 'h2', text: 'Step by step' },
            {
                type: 'ol',
                items: [
                    'Fill in the event scoring: the points per TH/s of power and the points per % of bonus, as published in the event announcement.',
                    'Type the profile name to load the room miners.',
                    'In RollerCoin, copy the text of the miners inventory and paste it into the inventory field.',
                    'Process the data. The tables show, for each miner, the points per unit and the total for the quantity you have.',
                    'Check the machines you plan to burn. The summary shows how many were selected, their total power and the points added up.',
                ],
            },
            { type: 'h2', text: 'How to choose what to burn' },
            {
                type: 'p',
                text: 'The tables are sorted by points per unit, so the first rows are the machines that yield the most points. A common strategy is to start with the duplicate and non-tradable miners in the inventory, which cannot be sold and are not producing, and only then think about removing machines from the room. Before burning something from the room, it is worth simulating the power loss in the Room Planner.',
            },
            {
                type: 'faq',
                items: [
                    {
                        q: 'Where do the scoring values come from?',
                        a: 'You enter the values of each event, according to the rules RollerCoin publishes. The tool only applies those values to the power and bonus of each miner.',
                    },
                    {
                        q: 'Do I need to paste the inventory?',
                        a: 'It is not required. Without the inventory, the tool calculates only the room miners.',
                    },
                ],
            },
        ],
    },
    {
        path: '/ranking',
        name: 'Community Ranking',
        title: 'RK FOX Community Ranking on RollerCoin | RK FOX',
        description:
            'Track the total power and the monthly growth of the RK FOX community members on RollerCoin, with a history chart and a request to join.',
        heading: 'RK FOX Community Ranking',
        guideHeading: 'How the Ranking works',
        blocks: [
            {
                type: 'p',
                text: 'The Ranking brings together players of the RK FOX community and shows the total power of each one, the position and the progress in the month. The power recorded at the beginning of the month serves as the base, and the site compares it with the current power of each profile to show how much each player has grown since then. The history appears in a chart.',
            },
            { type: 'h2', text: 'How to join the Ranking' },
            {
                type: 'ol',
                items: [
                    'Open the request form on the Ranking page.',
                    'Enter your in-game name (nick).',
                    'Copy the link of your avatar image from your RollerCoin profile and paste it into the indicated field.',
                    'Send it. You are added at the beginning of the following month.',
                ],
            },
            {
                type: 'faq',
                items: [
                    {
                        q: 'Why does my progress show as zero?',
                        a: 'If the site cannot read the current profile data at the moment, it shows the values recorded at the beginning of the month, without progress. Try again later.',
                    },
                    {
                        q: 'What data is sent when I ask to join?',
                        a: 'Only the nick and the avatar link you fill in. See the Privacy Policy for more details.',
                    },
                ],
            },
        ],
    },
    {
        path: '/hamsters/gerenciador',
        name: 'Hamster Manager',
        title: 'RollerCoin Hamster Manager: expeditions, Freon and rest | RK FOX',
        description: 'Keep track of your RollerCoin hamsters: who is on an expedition or in Freon, how much rest is left, phone alerts and statistics per expedition.',
        heading: 'Hamster Manager',
        guideHeading: 'Complete Hamster Manager tutorial',
        blocks: [
            { type: 'p', text: 'The manager keeps the list of your hamsters, marks who left on an expedition or went to Freon and works out by itself when each one comes back and when the rest ends. You don\'t have to open the game to remember who is free, or do the rest math after a failure.' },
            { type: 'p', text: 'There is no login. Everything is saved on your own device, in the browser or in the installed app. To use it on both computer and phone, use the backup explained below.' },
            { type: 'h2', text: '1. Add your hamsters' },
            {
                type: 'ol',
                items: [
                    'Open "My hamsters", pick the hamster from the list (it is split by generation) and tap Add. If you have two of the same, put 2 in "How many".',
                    'Give a nickname to repeated ones, for example "SOLaire 1" and "SOLaire 2", so you can tell them apart on the dashboard.',
                    'Enter the level. It only changes the numbers of 3rd generation hamsters, whose builder bonuses grow with the level.',
                    'For 3rd generation hamsters, pick the option you use in each slot of the Skill Builder. If you change it in the game, change it here too.',
                ],
            },
            { type: 'p', text: 'The manager adds up the rest and expedition time bonuses of each one: its own skill, the builder and the sets you completed with the hamsters you added. Open "Times used" on the card to see the total and where it comes from. If the game shows another value, write the right total there. For a -25% bonus, write 25.' },
            { type: 'h2', text: '2. Choose the usual expedition' },
            { type: 'p', text: 'In "My hamsters", choose the "Usual expedition" of each one. It comes already selected when you send the hamster. If you pick another one, the manager warns you and the button changes to "Send anyway", so you don\'t send the wrong hamster by accident.' },
            { type: 'h2', text: '3. Send a hamster on an expedition' },
            {
                type: 'ol',
                items: [
                    'On the Dashboard, tap Send on the card of a hamster that is Ready.',
                    'Check the expedition. The duration is already calculated with the hamster\'s time bonus. If the game shows another one, write it in "Duration", for example 2h30.',
                    'If you sent it in the game a few minutes earlier, say how many minutes ago it left, so the clock matches the game.',
                    'Tap Confirm. The card changes to Away and shows how much time is left.',
                ],
            },
            { type: 'p', text: 'Used a Speed Up, or an Ultimate that shortens the expedition, like the one Krampus has? Tap "Adjust time" and write how much is left in the game. If you logged it by mistake, use "Delete trip".' },
            { type: 'h2', text: '4. Send to Freon' },
            { type: 'p', text: 'Freon is in the same list of destinations and fits up to 3 hamsters at the same time. The duration depends on the level you bought in the event: 12 hours at level 1, 18 at level 2 and 24 at level 3 (with no upgrade, it is 6 hours). Choose your level once and it comes selected the next times. Freon never fails, and the rest after it is always 24 hours, with no effect from skills. That is why the rest starts counting by itself.' },
            { type: 'h2', text: '5. Completed or died: how the rest is calculated' },
            { type: 'p', text: 'When the expedition ends, the card shows Back and two buttons, each one with its rest time. Tap Completed if it went well or Died if the hamster didn\'t survive. The rest counts from the time the expedition ended, not from the time you tapped the button.' },
            {
                type: 'ul',
                items: [
                    'Completed: 24 hours of rest.',
                    'Died and you paid the buyback: the same rest as a success. Tick "I paid the buyback" before tapping Died.',
                    'Died and you didn\'t pay: double, 48 hours.',
                    'The hamster\'s rest bonus changes these values. SOLaire, with -25%, rests 18 hours, or 36 if it dies without the buyback.',
                    'Lady Minerra doesn\'t rest after a success. When she dies, it is 72 hours with the buyback paid and 144 without.',
                    'Kitsumi never rests.',
                ],
            },
            { type: 'p', text: 'Some hamsters sometimes skip the rest: by luck, with Overtime Duty (like Dusty McUncle and Frosty), or by using their Ultimate (Captain Jack Pot, Eliza Bit and Davy Coins). The site can\'t know when that happens. Tick "Skipped the rest" before tapping Completed, and it is ready right away.' },
            { type: 'p', text: 'If another hamster or an item shortened the rest, like Hamageddon, Homie Hamtana or Skip Rest, use "Adjust time" or "It\'s ready now" on the card of the one that is resting. Marked the wrong result? Tap "Fix result".' },
            { type: 'h2', text: '6. Turn on the alerts' },
            { type: 'p', text: 'In "Alerts and backup", tap "Turn on alerts" and allow notifications. You get an alert when a hamster comes back and when the rest ends. These alerts only go off while the manager is open, even in another tab or minimized on the computer. On phones, the system pauses a closed app, so there are two extra options:' },
            {
                type: 'ul',
                items: [
                    'ntfy: a free app with no sign-up. Install ntfy on your phone, create a topic in "Alerts and backup", subscribe to that topic in the app and turn on the option. The manager schedules the alert and it arrives on time, even with everything closed.',
                    'Calendar: the Calendar button on each card downloads a reminder with an alarm, to open in your phone\'s calendar.',
                ],
            },
            { type: 'h2', text: '7. Install it on your phone' },
            { type: 'p', text: 'Once installed, the manager opens like an app, with its own icon, and works even without internet.' },
            {
                type: 'ol',
                items: [
                    'Android (Chrome): in "Alerts and backup", tap "Install app". If the button doesn\'t show, use Chrome\'s ⋮ menu and "Add to Home screen".',
                    'iPhone and iPad (iOS 16.4 or newer): open the manager in Safari, tap Share and "Add to Home Screen". Open it from the new icon and only then turn on the alerts.',
                    'Computer (Chrome or Edge): click the install icon in the address bar.',
                ],
            },
            { type: 'p', text: 'On iPhone, the installed app keeps its data separate from Safari. If you had already added everything in Safari, make a backup there and import it inside the app. Prefer the installed app: Safari can delete the data of a site you don\'t visit for a few days.' },
            { type: 'h2', text: '8. Read the statistics' },
            { type: 'p', text: 'The Statistics tab shows, for each hamster at each destination, how many times it went, how many it completed, how many it died, the success rate and the total hours away. Use it to find out who can handle the hardest maps and who does better on the short ones.' },
            { type: 'h2', text: '9. Take your data to another device' },
            {
                type: 'ol',
                items: [
                    'On the first device, open "Alerts and backup" and tap "Download backup" or "Copy as text".',
                    'Send the file or the text to the other device, for example in a message to yourself.',
                    'On the other device, tap "Import file", or paste the text and tap "Import pasted text".',
                ],
            },
            { type: 'p', text: 'The backup carries the exact departure and return times, so the time left is already right. Importing replaces the data on the other device, so always use the most recent backup.' },
            { type: 'h2', text: '10. When the season changes' },
            { type: 'p', text: 'The list of expeditions is updated on the site every season. If the game changes first, adjust the hours in the Expeditions tab, hide a map that is gone or add a new one. These changes apply only to your device and go along in the backup.' },
            {
                type: 'faq',
                items: [
                    { q: 'Do the numbers always match the game?', a: 'The rules come from the RollerCoin blog and FAQ and from people who play every day, but the game changes often. When in doubt, trust the game, and you can adjust the duration and the rest by hand.' },
                    { q: 'Does my data go anywhere?', a: 'No. It stays only on your device. The one exception is if you turn on ntfy: then the hamster name, the destination and the alert time go to the ntfy server, so it can send the notification.' },
                    { q: 'I cleared my browser and lost everything. Can I get it back?', a: 'Only with a backup. Download one from time to time, especially before clearing the browser or changing phones.' },
                ],
            },
            { type: 'links', items: [{ label: 'Showcase with every hamster', to: '/hamsters' }] },
            { type: 'p', text: AVISO_INDEPENDENTE },
        ],
    },
];

// ---------------------------------------------------------------------------
// Institutional pages
// ---------------------------------------------------------------------------
export const pages = [
    {
        path: '/sobre',
        title: 'About RK FOX | RK FOX',
        description: 'Who makes RK FOX, what the RollerCoin tools on the site are for and how the project is supported.',
        heading: 'About RK FOX',
        blocks: [
            {
                type: 'p',
                text: 'RK FOX is a YouTube channel and a Telegram community about RollerCoin. This site was born to bring together, in one place, the tools the community uses every day to plan the room, compare miner trades and understand how much the account power yields in each coin.',
            },
            { type: 'h2', text: 'What the tools are for' },
            {
                type: 'p',
                text: 'RollerCoin has a lot of numbers: power, bonus, sets, leagues, network power and block rewards. The tools do that math for you from the public data of your profile, so that every decision to buy, sell, trade or burn is made knowing the effect on your power and your earnings.',
            },
            { type: 'h2', text: 'Independence and transparency' },
            { type: 'p', text: AVISO_INDEPENDENTE },
            {
                type: 'p',
                text: 'The site is free. To support itself, it may show ads and contains referral links, such as the RollerCoin sign-up link and some partner offers. If you sign up through one of these links, RK FOX may receive a reward, at no extra cost to you.',
            },
            { type: 'h2', text: 'Talk to us' },
            {
                type: 'p',
                text: `Tool suggestions, corrections and partnerships can be sent to ${SITE.email}. You can also find RK FOX on YouTube and Telegram.`,
            },
            { type: 'links', items: [{ label: 'Contact page', to: '/contato' }] },
        ],
    },
    {
        path: '/contato',
        title: 'Contact | RK FOX',
        description: 'How to reach RK FOX: email, YouTube and the Telegram community.',
        heading: 'Contact',
        blocks: [
            {
                type: 'p',
                text: 'For questions about the tools, error reports, suggestions or partnership proposals, write to the email below. When reporting an error, say which tool you were using and what appeared on the screen, it helps to fix it faster.',
            },
            {
                type: 'ul',
                items: [`Email: ${SITE.email}`, 'YouTube: @RKFox', 'Telegram: RK FOX community (link on the home page)'],
            },
            {
                type: 'p',
                text: 'RK FOX has no access to your RollerCoin account and never asks for a password, verification codes or payment data. Problems with withdrawals, purchases or your account must be handled directly with RollerCoin support.',
            },
        ],
    },
    {
        path: '/privacidade',
        title: 'Privacy Policy | RK FOX',
        description:
            'How the RK FOX site handles data, cookies and ads, which third-party services it uses and how to exercise your rights under the LGPD.',
        heading: 'Privacy Policy',
        blocks: [
            {
                type: 'p',
                text: 'This policy explains which information the RK FOX site (rk-fox.github.io) uses, what for and with whom it is shared. Last updated: December 26, 2026.',
            },
            { type: 'h2', text: 'Data you provide' },
            {
                type: 'ul',
                items: [
                    'RollerCoin profile name or link: used to fetch the public data of the profile (power, bonus, room and league). The query goes through an RK FOX intermediate server, which only forwards the request to RollerCoin.',
                    'Inventory text pasted into the tools: processed in your own browser and not sent to RK FOX.',
                    'Request to join the Ranking: the nick and the avatar link you fill in are saved in an RK FOX spreadsheet to build the ranking.',
                ],
            },
            { type: 'p', text: 'The site has no registration, does not ask for a password and does not collect payment data.' },
            { type: 'h2', text: 'Data collected automatically' },
            {
                type: 'ul',
                items: [
                    'Visit counter: each tool records an anonymous visit in a Google service (Apps Script), with no name or identification of the visitor.',
                    'Local storage: the site keeps in your browser a copy of the miners table to load faster. You can delete it at any time by clearing the site data in your browser.',
                    'Hamster Manager: your list of hamsters and the history are saved only in your browser. You can delete everything in the tool itself.',
                    'Hosting technical logs: the site is hosted on GitHub Pages, which may record technical data such as IP address for the security and operation of the service.',
                ],
            },
            { type: 'h2', text: 'Cookies and ads' },
            {
                type: 'p',
                text: "The site may show Google AdSense ads. Third-party vendors, including Google, use cookies to serve ads based on a user's previous visits to this and other websites. The use of advertising cookies allows Google and its partners to serve ads based on your visits to this site and to other sites on the internet.",
            },
            {
                type: 'p',
                text: 'You can turn off personalized advertising in Google Ads Settings (adssettings.google.com) and learn more about how Google uses data at policies.google.com/technologies/ads. You can also block or delete cookies in your browser settings.',
            },
            {
                type: 'p',
                text: 'The site may also show ads from cryptocurrency advertising networks, such as Coinzilla, Bitmedia and A-ADS (aads.com). These networks may use cookies or similar technologies to show ads, count views and clicks and prevent fraud. Each one has its own privacy policy, which applies to the data it collects.',
            },
            { type: 'h2', text: 'Third-party services' },
            {
                type: 'ul',
                items: [
                    'RollerCoin: source of the public profile, network and coin data.',
                    'Google (Sheets, Apps Script, Fonts and AdSense): miners spreadsheet, visit counter, ranking, site fonts and ads.',
                    'CoinGecko: coin prices, queried by RK FOX itself twice a day, with no visitor data.',
                    'Coinzilla, Bitmedia and A-ADS: cryptocurrency ads, when active.',
                    'ntfy (optional): if you turn on the ntfy alerts in the Hamster Manager, the hamster name, the destination and the alert time are sent to ntfy.sh, which sends the notification to your phone.',
                    'GitHub Pages and content delivery networks (CDN): hosting and site libraries.',
                ],
            },
            {
                type: 'p',
                text: 'The site also contains referral links to RollerCoin and to partner offers. When you click, you are subject to the privacy policy of the destination site.',
            },
            { type: 'h2', text: 'Your rights' },
            {
                type: 'p',
                text: `Under Brazil's General Data Protection Law (LGPD), you can request access to, correction or deletion of your data, such as removing your nick from the Ranking. Send the request to ${SITE.email}.`,
            },
            { type: 'h2', text: 'Changes' },
            {
                type: 'p',
                text: 'This policy may change when the site gets new features. The date of the last update is always at the top of the page.',
            },
        ],
    },
];

// ---------------------------------------------------------------------------
// Guides (articles)
// ---------------------------------------------------------------------------
export const guidesIndex = {
    path: '/guias',
    title: 'RollerCoin guides in English | RK FOX',
    description:
        'Guides to understand RollerCoin: how the bonus multiplies power, how the earnings per block are calculated and how to decide on miner trades and removals.',
    heading: 'RollerCoin guides',
    blocks: [
        {
            type: 'p',
            text: 'Short texts that explain the logic behind the RK FOX tools. The idea is for you to understand what each number means and be able to decide on your own, even without a calculator nearby.',
        },
    ],
};

export const guides = [
    {
        slug: 'bonus-e-poder-total',
        path: '/guias/bonus-e-poder-total',
        date: '2026-12-13',
        title: 'How the bonus multiplies your power in RollerCoin | RK FOX',
        description:
            'Understand the difference between base power, bonus and total power in RollerCoin and why a miner with a high bonus can be worth more than its own power.',
        heading: 'How the bonus multiplies your power in RollerCoin',
        summary: 'Base power, bonus and total power: why a small miner can weigh a lot on the account.',
        blocks: [
            {
                type: 'p',
                text: 'People who start in RollerCoin usually look only at the power of each miner. But the number that actually defines how much you mine is the total power, and it depends on two parts: the base power and the bonus. Understanding this math changes the way you choose, buy and sell machines.',
            },
            { type: 'h2', text: 'The three measures' },
            {
                type: 'ul',
                items: [
                    'Base power: the sum of the power of all the miners in the room.',
                    'Bonus: the sum of the bonus percentages of the miners and of the complete sets, among other sources.',
                    'Total power: the base power multiplied by (1 + bonus). This is the value the RK FOX tools use to calculate earnings.',
                ],
            },
            { type: 'h2', text: 'An example with numbers' },
            {
                type: 'p',
                text: 'An account with 10 PH/s of base power and 150% bonus has 10 × 2.5 = 25 PH/s of total power. Now imagine removing from the room a 1 PH/s miner that gives a 5% bonus. What remains is 9 PH/s of base power and 145% bonus, which gives 9 × 2.45 = 22.05 PH/s. The account lost 2.95 PH/s of total power, almost three times the power of the machine that left.',
            },
            {
                type: 'p',
                text: 'The reason is that the bonus of a miner does not count only for it: it counts for the whole room. The bigger your base power, the more each percentage point of bonus weighs. That is why, in large accounts, weak machines with a high bonus are usually the last to leave.',
            },
            { type: 'h2', text: 'What this changes in your decisions' },
            {
                type: 'ul',
                items: [
                    'Compare trades by the total power gain, not by the power of the new miner.',
                    'Be wary of selling machines with a high bonus just because their power is low.',
                    'Remember that breaking a set removes the bonus of the whole set, not only that of the piece sold.',
                ],
            },
            {
                type: 'p',
                text: 'The Room Planner does this math for each miner in your room and shows which one weighs the least. The Efficiency Calculator does the same math for a specific trade and tells you how much you pay for each EH/s gained.',
            },
            {
                type: 'links',
                items: [
                    { label: 'Open the Room Planner', to: '/whale' },
                    { label: 'Open the Efficiency Calculator', to: '/efficiency' },
                ],
            },
        ],
    },
    {
        slug: 'como-calcular-ganhos',
        path: '/guias/como-calcular-ganhos',
        date: '2026-12-13',
        title: 'How to calculate how much you earn per block, day and month in RollerCoin | RK FOX',
        description:
            'The math behind the earnings in RollerCoin: your share of the block, the network power, the block duration and the time until the minimum withdrawal.',
        heading: 'How to calculate how much you earn per block, day and month',
        summary: 'The formula for your share of the block and how to get to the daily and monthly earnings and the time to withdraw.',
        blocks: [
            {
                type: 'p',
                text: 'In RollerCoin, each coin has its own mining: a block with a fixed reward, a duration and a group of players sharing that reward. Your share depends on how much of the power of that group is yours. With three numbers you can estimate how much you earn.',
            },
            { type: 'h2', text: 'Your share of each block' },
            {
                type: 'p',
                text: 'The formula used by the Farm Calculator is: your share = your power ÷ (network power + your power) × block reward. If the network of a coin has 2,475 PH/s and you put 25 PH/s into it, your slice is 25 ÷ 2,500 = 1% of each block. The numbers in this example are illustrative.',
            },
            { type: 'h2', text: 'From the block to the day and the month' },
            {
                type: 'p',
                text: 'A day has 86,400 seconds. Dividing by the block duration, you know how many blocks happen per day: with 10-minute blocks, there are 144. The daily earnings are your share per block times that number, and the monthly earnings are the daily times 30.',
            },
            { type: 'h2', text: 'How long until the withdrawal' },
            {
                type: 'p',
                text: 'Each coin has a minimum amount for withdrawal. Dividing that minimum by your daily earnings, you get an idea of how many days it takes to be able to withdraw. This helps you choose between a coin that yields a little more and another that reaches the withdrawal much earlier.',
            },
            { type: 'h2', text: 'Your league defines who you share the block with' },
            {
                type: 'p',
                text: "The network power that goes into the math is not that of the whole game: it is that of your league. The Farm Calculator fetches, for your profile's league, the network power, the reward and the block duration of each coin. In other words, you only compete for each block with the players who are in the same league and mining the same coin.",
            },
            {
                type: 'p',
                text: 'The league also decides which coins you can mine. In the list the calculator uses today, Bronze 1 starts with a few coins and each division above unlocks others. From Diamond on, the list changes again, and RLT no longer appears. That is why two people with the same power, in different leagues, can have very different earnings.',
            },
            {
                type: 'p',
                text: 'When your power goes past the cap of your division, you change league, and all these numbers change together: network, rewards and coins. The leagues guide explains how this works and when it is worth holding your power below the cap.',
            },
            { type: 'links', items: [{ label: 'Read the leagues guide', to: '/guias/ligas-do-rollercoin' }] },
            { type: 'h2', text: 'Why the result changes every day' },
            {
                type: 'ul',
                items: [
                    'The network power of each coin goes up and down as players change their distribution.',
                    'Coin prices vary, so the value in dollars and reais does too.',
                    'The available coins and the network you share with depend on your league.',
                ],
            },
            {
                type: 'p',
                text: 'That is why it is worth redoing the math often. The Farm Calculator fetches the data from the day of the query and does it all at once, for all the coins of your league.',
            },
            { type: 'links', items: [{ label: 'Open the Farm Calculator', to: '/farm' }] },
        ],
    },
    {
        slug: 'vale-a-pena-trocar-minerador',
        path: '/guias/vale-a-pena-trocar-minerador',
        date: '2026-12-13',
        title: 'Is it worth trading a miner? How to measure the cost per power | RK FOX',
        description:
            'A simple way to decide miner trades in RollerCoin: calculate the real total power gain and how much RLT you pay for each EH/s.',
        heading: 'Is it worth trading a miner? How to measure the cost per power',
        summary: 'Net cost, real power gain and cost per EH/s to compare trades with each other.',
        blocks: [
            {
                type: 'p',
                text: 'Every miner trade has two sides: what you pay and how much total power you gain. Looking only at the price or only at the power of the new machine leads to bad decisions. The fairest way to compare trades is to calculate the cost per unit of power gained.',
            },
            { type: 'h2', text: 'Step 1: the net cost' },
            {
                type: 'p',
                text: 'The net cost is the price of the miner that comes in minus what you receive by selling the one that leaves. If you buy a machine for 30 RLT and sell another for 12 RLT, the net cost is 18 RLT.',
            },
            { type: 'h2', text: 'Step 2: the real gain' },
            {
                type: 'p',
                text: 'Recalculate the total power of the account without the machine that leaves and with the one that comes in, always with the bonus: base power × (1 + bonus). The real gain is the difference between that total and the current one. Since the bonus of each machine counts for the whole room, the real gain can be much bigger or much smaller than the power difference between the two machines.',
            },
            { type: 'h2', text: 'Step 3: the cost per EH/s' },
            {
                type: 'p',
                text: 'Divide the net cost by the real gain in EH/s. The result tells you how much RLT you pay for each EH/s added. The lower, the better. With this number you compare trades of different sizes on the same scale.',
            },
            {
                type: 'p',
                text: 'In the Efficiency Calculator, RK FOX uses these reference ranges: up to 1.30 RLT per EH/s is excellent, up to 2.10 is ok and above that is expensive. They are for comparing options, they are not a game rule, and they can change with the market.',
            },
            { type: 'h2', text: 'Watch out for the league change' },
            DESTAQUE_LIGA,
            {
                type: 'p',
                text: 'An example with made-up numbers, just to show the effect. In a certain coin, imagine that the Gold 3 network adds up to 1,000 EH/s and the Platinum 1 network adds up to 4,000 EH/s, with the same reward per block. With 19.9 EH/s in Gold 3, your share is about 2% of each block (19.9 ÷ 1,019.9). If a trade takes you to 20.5 EH/s and you move to Platinum 1, your share drops to about 0.5% (20.5 ÷ 4,020.5). The power went up 3%, and the earnings in that coin dropped to about a quarter.',
            },
            {
                type: 'p',
                text: "In real life the block reward and the coins can also change from one league to another, so the result can be better or worse than in the example. To compare, run the Farm Calculator with your profile and then with the public profile of a player who is already at the bottom of the next league. If it does not pay off, use the Room Organizer's league cap to build the best room without going over the limit.",
            },
            {
                type: 'links',
                items: [
                    { label: 'Open the Farm Calculator', to: '/farm' },
                    { label: 'Open the Room Organizer', to: '/organizer' },
                    { label: 'Read the leagues guide', to: '/guias/ligas-do-rollercoin' },
                ],
            },
            { type: 'h2', text: 'Common mistakes' },
            {
                type: 'ul',
                items: [
                    'Selling a machine with a high bonus to buy another with more power and less bonus, and ending up with less total power.',
                    'Forgetting that the machine sold was part of a set and losing the bonus of the set.',
                    'Comparing trades by the total price, and not by the cost of each EH/s gained.',
                    'Going past the league cap without checking whether the next league pays more.',
                ],
            },
            { type: 'links', items: [{ label: 'Open the Efficiency Calculator', to: '/efficiency' }] },
        ],
    },
    {
        slug: 'ligas-do-rollercoin',
        path: '/guias/ligas-do-rollercoin',
        date: '2026-12-13',
        title: 'RollerCoin leagues: power caps, rewards and when to move up | RK FOX',
        description:
            'How RollerCoin leagues work: divisions by power, the caps of each league, how rewards are split and why moving up a league can reduce your farm.',
        heading: 'RollerCoin leagues: caps, rewards and when it is worth moving up',
        summary: 'Divisions by power, the cap of each one and why moving up a league does not always increase earnings.',
        blocks: [
            {
                type: 'p',
                text: 'In RollerCoin, players are separated into leagues according to their total power. Each league has its own mining: its own coins, its own network power and its own rewards. Understanding which league you are in, and how far you are from its cap, changes the way you plan purchases and trades.',
            },
            { type: 'h2', text: 'The leagues and the divisions' },
            {
                type: 'p',
                text: 'There are seven leagues, from the lowest to the highest: Bronze, Silver, Gold, Platinum, Diamond, Titan and Emerald, each with three divisions (I, II and III). Above Emerald is Legend. Each division has a power cap: when you go past it, you move up to the next division.',
            },
            { type: 'h2', text: 'Power caps of each division' },
            { type: 'p', text: 'These are the caps RK FOX uses today in the Room Organizer. The numbers use a decimal point: 24.999 PH/s is almost 25 PH/s.' },
            { type: 'ul', items: leagueCapLines('en') },
            {
                type: 'p',
                text: 'RollerCoin can change these limits. If the number in the game is different, the one in the game counts, and the table here will be updated.',
            },
            { type: 'h2', text: 'How the rewards are split' },
            {
                type: 'p',
                text: 'Each coin has blocks with a fixed reward. Within a league, that reward is split among the players of that league who are mining the coin, in proportion to the power of each one. The Farm Calculator does exactly this math: it fetches the network power, the reward and the block duration of your league and calculates your share.',
            },
            {
                type: 'p',
                text: 'The coins also change with the league. In the list the calculator uses today, Bronze 1 has few coins and each division above unlocks a few more. From Diamond on, the list changes, and RLT no longer appears.',
            },
            { type: 'h2', text: 'Moving up a league can reduce your earnings' },
            DESTAQUE_LIGA,
            {
                type: 'p',
                text: 'Those who have just moved up are at the bottom of the new league, with little power compared to the other players there. Those right below the cap are at the top of the previous league, among weaker players. Depending on the network and the reward of each league, the top of the lower league can yield more than the bottom of the upper league. In practice, many players hold their power a little below the cap until they have enough power to arrive strong in the next league.',
            },
            {
                type: 'p',
                text: 'Example with made-up numbers: in a coin where the Gold 3 network adds up to 1,000 EH/s and the Platinum 1 network adds up to 4,000 EH/s, with the same reward per block, someone with 19.9 EH/s in Gold 3 gets about 2% of each block. With 20.5 EH/s in Platinum 1, the share drops to about 0.5%.',
            },
            { type: 'h2', text: 'How to use the tools to decide' },
            {
                type: 'ol',
                items: [
                    'Run the Farm Calculator with your profile to see how much you earn today in your league.',
                    'Run the same calculator with the public profile of a player who is at the bottom of the next league, to see the coins and the network there.',
                    'Compare the earnings per day in the coins you usually mine.',
                    "If the upper league does not pay off yet, use the Room Organizer's league cap to build the best room without going over the limit.",
                    'Before each trade, check in the Efficiency Calculator whether the power gained is worth the cost.',
                ],
            },
            {
                type: 'links',
                items: [
                    { label: 'Open the Farm Calculator', to: '/farm' },
                    { label: 'Open the Room Organizer', to: '/organizer' },
                    { label: 'Open the Efficiency Calculator', to: '/efficiency' },
                ],
            },
            {
                type: 'faq',
                items: [
                    {
                        q: 'How long after going past the cap do I change league?',
                        a: 'That depends on the RollerCoin rules, which can change. Check in the game itself when your league is updated.',
                    },
                    {
                        q: 'If my power drops, do I go back to the lower league?',
                        a: 'The league follows the total power, so a big drop can take you back. Check in the game how and when this happens.',
                    },
                    {
                        q: 'Why does the Room Organizer suggest a cap?',
                        a: 'When you load the profile, the Organizer reads your league and suggests its cap. That way the optimization builds the best room without going over the limit, so you do not move up a league by accident.',
                    },
                ],
            },
        ],
    },
    {
        slug: 'qual-minerador-tirar-da-sala',
        path: '/guias/qual-minerador-tirar-da-sala',
        date: '2026-12-13',
        title: 'Which miner to remove from the room when it is full | RK FOX',
        description:
            'How to choose which miner to remove from your RollerCoin room: impact on total power, sets, duplicate machines and tradability.',
        heading: 'Which miner to remove from the room when it is full',
        summary: 'Impact on total power, sets, duplicates and tradability: what to look at before removing a machine.',
        blocks: [
            {
                type: 'p',
                text: 'With the room full, each new miner requires removing another one. The wrong choice can cost more power than the new machine adds. These are the points worth looking at before deciding.',
            },
            { type: 'h2', text: '1. The impact on total power' },
            {
                type: 'p',
                text: 'For each machine, ask how much total power the account would lose without it. This impact combines the machine power and the bonus it gives to the whole room. The ideal candidate to leave is the one with the smallest impact.',
            },
            { type: 'h2', text: '2. Complete sets' },
            {
                type: 'p',
                text: 'If the machine is part of a complete set, removing it breaks the set and takes the set bonus with it. A weak piece of a set can have a much bigger impact than it seems.',
            },
            { type: 'h2', text: '3. Duplicates and tradability' },
            {
                type: 'p',
                text: 'Machines that can be sold on the marketplace turn into RLT when they leave. The ones that cannot only serve to stay in the room, go to the inventory or be used in burn events. When making room, consider this destination: removing a tradable machine and selling it can pay for part of the trade.',
            },
            { type: 'h2', text: '4. Size' },
            {
                type: 'p',
                text: '2-cell miners take up the space of two 1-cell ones. Compare the impact per occupied cell when the trade involves different sizes.',
            },
            { type: 'h2', text: 'How to do it fast' },
            {
                type: 'p',
                text: 'The Room Planner calculates the impact of each machine in your room, already considering bonus and sets, and shows the 10 with the smallest impact. The Room Organizer lets you test the whole setup, with the inventory, before touching the account.',
            },
            {
                type: 'links',
                items: [
                    { label: 'Open the Room Planner', to: '/whale' },
                    { label: 'Open the Room Organizer', to: '/organizer' },
                ],
            },
        ],
    },
];

export const newsIndex = {
    path: '/novidades',
    title: 'RollerCoin news explained | RK FOX',
    description: 'The news from the official RollerCoin blog explained, with what changes for the player.',
    heading: 'RollerCoin news',
    blocks: [
        {
            type: 'p',
            text: 'Summaries of the news published on the official RollerCoin blog, with what each change means in practice. Each text includes the link to the original post.',
        },
    ],
};

export const notFound = {
    path: '/404',
    title: 'Page not found | RK FOX',
    description: home.description,
    heading: 'Page not found',
    blocks: [
        { type: 'p', text: 'The address you opened does not exist or has moved.' },
        { type: 'links', items: [{ label: 'Back to the home page', to: '/' }, { label: 'See the guides', to: '/guias' }] },
    ],
};

// ---------------------------------------------------------------------------
// Hamster showcase (the data of each hamster is in content/hamsters.json)
// ---------------------------------------------------------------------------
export const hamstersIndex = {
    path: '/hamsters',
    title: 'RollerCoin Hamster Showcase: stats, skills and sets | RK FOX',
    description:
        'All RollerCoin expedition hamsters: Health, Strength and Luck, explained skills, Ultimate, Skill Builder and sets.',
    heading: 'RollerCoin Hamster Showcase',
};

const ordinal = (n) => (n === 1 ? '1st' : n === 2 ? '2nd' : n === 3 ? '3rd' : `${n}th`);

export const hamsterMeta = (h) => ({
    path: `/hamsters/${h.slug}`,
    title: `${h.nome}: stats, skills and set | RollerCoin Hamsters | RK FOX`,
    description: `${h.nome}, ${ordinal(h.geracao)} generation RollerCoin hamster. Health ${h.vida}, Strength ${h.forca}, Luck ${h.sorte}. ${h.resumo}`.slice(0, 300),
});

// Title and description of a news post and of the Event Pass page.
export const newsPostMeta = (n) => ({ title: `${n.title} | RK FOX`, description: n.description });
export const eventMeta = { title: 'Event Pass | RK FOX', description: home.description, heading: 'Event Pass' };
