/**
 * Advice, written against what the person actually told us.
 *
 * Each idea says when it applies, why it fits this person, how to begin, and what it changes.
 * Savings are never typed in: `cut` scales the person's own sources of emissions, so every
 * figure shown comes out of their own footprint.
 */
import type { CategoryId, GreenPrintState } from "@/store/state";
import { fullYearCooking } from "@/engine/calculate";

export type When = "week" | "months" | "bigger";
export interface Facts {
  name: string; people: number; home: "room" | "flat" | "bungalow" | "duplex"; state: string; city: string;
  power: Partial<NonNullable<GreenPrintState["answers"]["power"]>>; travel: Partial<NonNullable<GreenPrintState["answers"]["transport"]>>;
  cooking: Partial<NonNullable<GreenPrintState["answers"]["cooking"]>>; food: Partial<NonNullable<GreenPrintState["answers"]["food"]>>;
  goods: Partial<NonNullable<GreenPrintState["answers"]["goods"]>>; waste: Partial<NonNullable<GreenPrintState["answers"]["waste"]>>;
  /** kg a year from each source. */
  kg: Record<string, number>;
}
export interface Action {
  id: string; category: CategoryId; when: When;
  if: (f: Facts) => boolean;
  title: string | ((f: Facts) => string);
  why: (f: Facts) => string;
  first: string | ((f: Facts) => string);
  /** What is left of each source, from 0 (gone) to 1 (unchanged). */
  cut?: (f: Facts) => Record<string, number>;
  /** For advice that matters for health or safety more than for carbon. */
  good?: string;
}

const gen = (f: Facts) => !!f.power.hasGenerator, bigGen = (f: Facts) => ["two-cans", "drum"].includes(f.power.generatorFuelPerWeek ?? "");
const drives = (f: Facts) => f.travel.mainMode === "own-car", rents = (f: Facts) => f.home === "room" || f.home === "flat";
const solid = (f: Facts) => f.cooking.mainFuel === "charcoal" || f.cooking.mainFuel === "firewood", smoky = (f: Facts) => solid(f) || f.cooking.mainFuel === "kerosene";
const uses = (f: Facts, x: string) => f.cooking.mainFuel === x || !!f.cooking.secondaryFuels?.includes(x as never);
/** Which of this person’s sources a fuel is: their main one, or one on the side. */
const fuelLine = (f: Facts, x: string) => (f.cooking.mainFuel === x ? "cook-main" : `cook-${x}`);
const panels = (f: Facts) => !!f.power.solarCoveragePercent;
const goodGrid = (f: Facts) => f.power.gridHoursPerDay === "half-day" || f.power.gridHoursPerDay === "most-day";
const lagos = (f: Facts) => f.state === "Lagos", abuja = (f: Facts) => f.state.startsWith("FCT");
const sunny = (f: Facts) => ["Kano", "Katsina", "Jigawa", "Kaduna", "Kebbi", "Sokoto", "Zamfara", "Borno", "Yobe", "Bauchi", "Gombe", "Adamawa", "Niger", "Plateau", "Nasarawa", "FCT (Abuja)"].includes(f.state);
const fuelName = (f: Facts) => ({ charcoal: "charcoal", firewood: "firewood", kerosene: "kerosene", "gas-lpg": "gas", electric: "electricity" })[f.cooking.mainFuel ?? "gas-lpg"];
const litres = (f: Facts) => ({ little: "a few litres", "a-few": "a small keg", "jerry-can": "a jerry can", "two-cans": "three jerry cans", drum: "a drum" })[f.power.generatorFuelPerWeek ?? "a-few"];
const ac = (f: Facts) => f.power.cooling === "one-ac" || f.power.cooling === "several-ac";
/** What is left if the main fuel's work moves to another fuel, never more than now. */
const swapTo = (f: Facts, to: "gas-lpg" | "electric", share: number) => { const now = f.kg["cook-main"] || 1; return { "cook-main": Math.min(1, 1 - share + (share * fullYearCooking(to)) / f.people / now) }; };

export const ACTIONS: Action[] = [
  /* ── Power ── */
  { id: "gen-curfew", category: "power", when: "week", if: (f) => gen(f) && f.power.generatorFuelPerWeek !== "little", title: "Give your generator a bedtime",
    why: (f) => `It drinks about ${litres(f)} a week. Most of the night it is only carrying fans, a fridge and chargers.`,
    first: "Agree one time with everyone at home, and switch it off two hours earlier than usual from tonight.", cut: () => ({ gen: 0.75 }) },
  { id: "gen-size", category: "power", when: "months", if: (f) => bigGen(f) && f.power.generatorType !== "small-petrol", title: "Match the generator to the load",
    why: (f) => `A ${f.power.generatorType === "large-diesel" ? "big diesel set" : "midsize generator"} burns a lot of fuel even when almost nothing is plugged in. Light evenings don’t need it.`,
    first: "List what really runs after 10 pm. If it’s under about 1 kW, use a smaller set or a battery for those hours.", cut: () => ({ gen: 0.7 }) },
  { id: "gen-service", category: "power", when: "week", if: gen, title: "Service the generator on time",
    why: () => "Dirty plugs, old oil and a clogged air filter make it burn more fuel for the same light.",
    first: "Check the oil and air filter this weekend, then write the next service date on the casing.", cut: () => ({ gen: 0.93 }) },
  { id: "gen-outside", category: "power", when: "week", if: (f) => gen(f) && f.home !== "duplex", title: "Move the generator well away from windows",
    why: (f) => (f.home === "room" || f.home === "flat" ? "Homes are close together where you live, so fumes from one balcony or corridor drift into everyone’s rooms." : "Generator fumes carry carbon monoxide, which has no smell."),
    first: "Never run it indoors, on a balcony or in a corridor. Keep it outside, downwind, with the exhaust facing away.", good: "Protects everyone from carbon monoxide" },
  { id: "heavy-on-grid", category: "power", when: "week", if: (f) => gen(f) && f.power.gridHoursPerDay !== "almost-none", title: "Save the heavy jobs for when there’s light",
    why: (f) => `You get ${goodGrid(f) ? "a good stretch of" : "a few hours of"} supply most days. Ironing, washing and pumping water then keeps that work off your generator.`,
    first: "Keep a pile for ironing and do it all in one go the next time light comes.", cut: () => ({ gen: 0.88, grid: 1.03 }) },
  { id: "battery-night", category: "power", when: "months", if: (f) => gen(f) && !f.power.hasSolarOrInverter && rents(f), title: "Let a battery carry the night",
    why: (f) => `You don’t need a roof for this. In a ${f.home === "room" ? "room" : "flat"}, a portable power station or small inverter charges when there’s light and runs fans, bulbs, TV and phones in silence.`,
    first: "Add up the watts of what you use at night, then ask an installer for a battery that covers six hours of it.", cut: () => ({ gen: 0.45, grid: 1.12 }) },
  { id: "roof-solar", category: "power", when: "bigger", if: (f) => gen(f) && !panels(f) && !rents(f), title: "Put your roof to work",
    why: (f) => `A ${f.home} has the space for panels${sunny(f) ? `, and ${f.state.startsWith("FCT") ? "Abuja" : f.state} gets some of the strongest sun in the country` : ""}. Panels and a battery can take over most of what your generator does.`,
    first: "Ask two installers for a load check, and compare what each system runs at night, not only its size.", cut: () => ({ gen: 0.3, grid: 0.75 }) },
  { id: "estate-solar", category: "power", when: "bigger", if: (f) => f.home === "flat" && gen(f) && !panels(f), title: "Raise shared solar with your neighbours",
    why: () => "One system on the block’s roof can replace a generator on every balcony, and each flat needs less than you’d think.",
    first: "Put it on the agenda at the next residents’ meeting and count how many flats are interested.", cut: () => ({ gen: 0.35, grid: 0.85 }) },
  { id: "more-solar", category: "power", when: "months", if: (f) => panels(f) && (f.power.solarCoveragePercent ?? 0) < 75 && gen(f), title: "Grow the solar you already have",
    why: (f) => `It already covers ${f.power.solarCoveragePercent === 50 ? "about half the house" : "your fans and lights"}, so the hard part is done. Adding panels or battery is simpler than starting again.`,
    first: "Ask your installer how much more your inverter can take before it needs replacing.", cut: () => ({ gen: 0.6 }) },
  { id: "solar-care", category: "power", when: "week", if: panels, title: "Wash your panels",
    why: (f) => (sunny(f) ? "Harmattan dust settles thickly in your part of the country and quietly takes a slice of your power." : "Dust, pollen and bird droppings quietly take a slice of your power."),
    first: "Wipe them with water and a soft cloth early in the morning, before they get hot.", cut: (f): Record<string, number> => (gen(f) ? { gen: 0.94 } : { grid: 0.96 }) },
  { id: "ac-24", category: "power", when: "week", if: ac, title: "Set the AC to 25 and add a fan",
    why: (f) => `${f.power.cooling === "several-ac" ? "Several ACs are" : "The AC is"} probably the hungriest thing in your home. A fan moving the air lets you raise the setting and still feel cool.`,
    first: "Set it to 25°C tonight, turn on the sleep timer, and shut the door of the room.", cut: () => ({ grid: 0.85, gen: 0.9 }) },
  { id: "ac-inverter", category: "power", when: "bigger", if: (f) => f.power.cooling === "several-ac", title: "Make your next AC an inverter model",
    why: () => "An inverter AC slows down instead of switching on and off, so it uses far less power for the same cool room.",
    first: "Start with the bedroom unit that runs longest, and check the energy label before you buy.", cut: () => ({ grid: 0.75, gen: 0.85 }) },
  { id: "cool-home", category: "power", when: "months", if: (f) => ac(f) && !rents(f), title: "Cool the house before the AC does",
    why: () => "Shade on the walls that face the afternoon sun, a light-coloured roof and trees near the windows keep heat out in the first place.",
    first: "Find the hottest wall at 4 pm and plan shade, a climber or a tree for that side.", cut: () => ({ grid: 0.9, gen: 0.93 }) },
  { id: "led", category: "power", when: "week", if: () => true, title: "Finish the switch to LED bulbs",
    why: (f) => (f.power.hasSolarOrInverter || gen(f) ? "LEDs use a fraction of the power of old bulbs, so your generator or battery lasts longer every night." : "LEDs give the same light for a fraction of the power."),
    first: "Count the bulbs that still get hot, and replace the one you use longest first.", cut: () => ({ grid: 0.96, gen: 0.97 }) },
  { id: "standby", category: "power", when: "week", if: goodGrid, title: "Switch off at the wall",
    why: () => "You have light for much of the day, so decoders, TVs, water dispensers and chargers sit there drawing power even when nobody uses them.",
    first: "Put the TV and decoder on one extension and switch it off at bedtime.", cut: () => ({ grid: 0.94 }) },
  { id: "solar-pump", category: "power", when: "bigger", if: (f) => gen(f) && f.home === "duplex", title: "Let the sun pump your water",
    why: () => "If your generator also runs a borehole, a small solar pump can fill the tank in the daytime instead.",
    first: "Fit a float switch first so the pump never runs on a full tank.", cut: () => ({ gen: 0.9 }) },
  { id: "pump-timing", category: "power", when: "week", if: (f) => gen(f) && !rents(f), title: "Pump once, not every evening",
    why: () => "If the generator pumps your water, starting it for that alone wastes most of the fuel it burns.",
    first: "Fill the tank fully when there’s light, and fix any tap that drips.", cut: () => ({ gen: 0.95 }) },

  /* ── Getting around ── */
  { id: "one-less-trip", category: "transport", when: "week", if: drives, title: "Drop one drive a week",
    why: () => "Errands done one by one burn the most fuel. Bundled into one round, they often take a single trip.",
    first: "Keep an errand list on your phone and do them together on one day.", cut: () => ({ car: 0.88 }) },
  { id: "carpool", category: "transport", when: "months", if: (f) => drives(f) && f.travel.carShare === "alone", title: "Fill one more seat",
    why: () => "You usually drive alone. One colleague or neighbour in the car halves what each of you puts into the air on that trip.",
    first: "Ask one person who lives on your route about sharing two days a week.", cut: () => ({ car: 0.8 }) },
  { id: "tyres", category: "transport", when: "week", if: drives, title: "Check your tyres and take weight out of the boot",
    why: () => "Soft tyres and a heavy boot make the engine work harder in every hold-up.",
    first: "Pump them to the number printed on the driver’s door frame the next time you buy fuel.", cut: () => ({ car: 0.96 }) },
  { id: "idle", category: "transport", when: "week", if: (f) => drives(f) && f.travel.carFuelPerWeek !== "light", title: (f) => (lagos(f) ? "Beat the go-slow" : "Leave before the rush"),
    why: (f) => (lagos(f) ? "Lagos traffic burns fuel while you stand still. Moving your start by 45 minutes can change the whole trip." : "Standing in traffic burns fuel and gets you nowhere."),
    first: "Try leaving 45 minutes earlier for one week and see how the fuel gauge moves.", cut: () => ({ car: 0.92 }) },
  { id: "transit-day", category: "transport", when: "months", if: (f) => drives(f) || f.travel.mainMode === "ride-hail", title: (f) => (lagos(f) ? "Take BRT, rail or the ferry twice a week" : abuja(f) ? "Take the bus or train twice a week" : "Share the ride twice a week"),
    why: (f) => (drives(f) ? "In a full bus, each passenger is responsible for a small fraction of what you put out driving." : "The driver’s empty trip to reach you counts too. A bus or shared ride has no empty trip."),
    first: (f) => (lagos(f) ? "Check if a BRT corridor, the Blue or Red Line or a ferry jetty is near one end of your route." : "Pick the two days with the least to carry."), cut: () => ({ car: 0.65, rides: 0.65 }) },
  { id: "next-car", category: "transport", when: "bigger", if: (f) => drives(f) && f.travel.carFuelPerWeek === "heavy", title: "Choose the next car for its fuel, not its size",
    why: () => "You buy a lot of petrol each week. A smaller engine, a hybrid or a CNG conversion from an approved centre would change that every single day you drive.",
    first: "Work out what you get from 10 litres now, so you can compare properly when the time comes.", cut: () => ({ car: 0.65 }) },
  { id: "work-home", category: "transport", when: "months", if: (f) => (drives(f) && f.travel.carFuelPerWeek !== "light") || f.travel.dailyDistance === "long", title: "Ask for one day a week from home",
    why: () => "You cover a lot of ground every day. The cleanest trip is the one you don’t need to make.",
    first: "Suggest a trial month for the day with the fewest meetings.", cut: () => ({ car: 0.85, rides: 0.82 }) },
  { id: "short-walk", category: "transport", when: "week", if: (f) => ["keke", "okada", "ride-hail"].includes(f.travel.mainMode ?? "") && f.travel.dailyDistance !== "long", title: "Walk the last stretch",
    why: () => "Short hops add up over a year, and walking them is good for your heart too.",
    first: "Get down one stop early on the way home, while it’s still light.", cut: () => ({ rides: 0.85 }) },
  { id: "helmet", category: "transport", when: "week", if: (f) => f.travel.mainMode === "okada", title: "Carry your own helmet",
    why: () => "Okada is already light on fuel. What it needs is protection.", first: "Choose one that fits snugly, and fasten the strap every time.", good: "Protects your life on every ride" },
  { id: "keep-shared", category: "transport", when: "week", if: (f) => f.travel.mainMode === "danfo-brt" || f.travel.mainMode === "walk", title: "Bring someone with you",
    why: (f) => (f.travel.mainMode === "walk" ? "You already move without burning anything. Your habit is worth spreading." : "You already travel in one of the cleanest ways there is. Your habit is worth spreading."),
    first: "Show one friend who drives how you make the trip.", good: "Spreads a habit that already works" },
  { id: "interstate-bus", category: "transport", when: "months", if: (f) => f.travel.interstateFrequency === "often", title: "Join up your trips out of state",
    why: () => "You’re on the highway most weeks. Staying longer and going less often covers the same work in fewer journeys.",
    first: "Look at next month and see which two trips could become one.", cut: () => ({ interstate: 0.65 }) },
  { id: "train", category: "transport", when: "months", if: (f) => f.travel.interstateFrequency !== "never" && (lagos(f) || abuja(f) || ["Kaduna", "Oyo", "Ogun"].includes(f.state)), title: (f) => (lagos(f) || ["Oyo", "Ogun"].includes(f.state) ? "Take the train to Ibadan or Lagos" : "Take the Abuja–Kaduna train"),
    why: () => "There’s a rail line where you live. A full train moves each person on less fuel than a car.",
    first: "Check the timetable before your next trip and book early.", cut: () => ({ interstate: 0.85 }) },
  { id: "fewer-flights", category: "transport", when: "bigger", if: (f) => f.travel.flightsPerYear === "several", title: "Turn three trips into two longer ones",
    why: (f) => (f.travel.flightDestination === "beyond" ? "One long flight can put out more than months of life at home. This is where your biggest change is." : "Take-off burns the most fuel, so many short flights add up quickly."),
    first: "Plan the year’s travel in one sitting and combine what you can.", cut: () => ({ flights: 0.67 }) },
  { id: "one-flight", category: "transport", when: "bigger", if: (f) => (f.travel.flightsPerYear === "one" || f.travel.flightsPerYear === "two"), title: (f) => (f.travel.flightDestination === "nigeria" ? f.travel.flightsPerYear === "one" ? "Make that trip by road or rail next time" : "Make one of those trips by road or rail" : "Make the next long trip count"),
    why: (f) => (f.travel.flightDestination === "nigeria" ? "On routes a train or coach can cover, each seat puts out far less." : `One return trip ${f.travel.flightDestination === "beyond" ? "abroad can equal months of daily life" : "across Africa adds up fast"}. Going less often and staying longer is what helps.`),
    first: "Before you book, ask if a call could do the job this time.", cut: () => ({ flights: 0.6 }) },

  /* ── Cooking ── */
  { id: "gas-main", category: "cooking", when: "months", if: (f) => smoky(f) && !uses(f, "gas-lpg"), title: "Move your everyday cooking to gas",
    why: (f) => (solid(f) ? `Whoever cooks with ${fuelName(f)} breathes that smoke every day. Gas ends the smoke and takes pressure off the trees.` : "Kerosene fumes fill the kitchen and spills start fires. Gas burns cleaner."),
    first: "Start with a 5 or 6 kg cylinder and a single burner, and use it for breakfast first.", cut: (f) => swapTo(f, "gas-lpg", 0.8) },
  { id: "gas-more", category: "cooking", when: "week", if: (f) => solid(f) && uses(f, "gas-lpg"), title: "Let gas take the everyday pots",
    why: (f) => `You already have gas. Use it for the daily meals and keep ${fuelName(f)} for big occasions.`,
    first: "Decide which three meals a week move to gas, starting tomorrow.", cut: (f) => swapTo(f, "gas-lpg", 0.5) },
  { id: "better-stove", category: "cooking", when: "months", if: solid, title: (f) => `Get a stove that wastes less ${fuelName(f)}`,
    why: (f) => (f.cooking.mainFuel === "firewood" ? "An open three-stone fire sends most of its heat into the air. A built stove traps it around the pot." : "A clay-lined charcoal stove holds heat, so the same pot cooks with fewer coals."),
    first: "Ask in the market for an improved or clay-lined stove, and cook one pot on it before you buy.", cut: () => ({ "cook-main": 0.65 }) },
  { id: "cook-air", category: "cooking", when: "week", if: smoky, title: "Cook where the smoke can leave",
    why: (f) => `${f.people > 2 ? "With several of you at home, the little ones" : "Anyone near the stove"} may be breathing this in. Two openings facing each other clear a kitchen quickly.`,
    first: "Cook outside or under an open roof when it’s dry, and keep little ones away from the smoke.", good: "Protects lungs, especially children’s" },
  { id: "dry-wood", category: "cooking", when: "week", if: (f) => uses(f, "firewood"), title: "Burn only dry wood",
    why: () => "Wet wood spends its heat boiling its own water, so you burn more and smoke more.",
    first: "Stack wood off the ground and under cover for a few weeks before you use it.", cut: (f) => ({ [fuelLine(f, "firewood")]: 0.9 }) },
  { id: "pressure-pot", category: "cooking", when: "months", if: (f) => f.cooking.mainFuel !== undefined, title: "Use a pressure pot for beans and meat",
    why: (f) => `Beans, goat meat and shaki take the longest on the fire. A pressure pot cuts that time by more than half${f.people > 3 ? ", and you cook for a full house" : ""}.`,
    first: "Try it with beans first. That’s where you’ll notice the difference.", cut: () => ({ "cook-main": 0.85 }) },
  { id: "soak-beans", category: "cooking", when: "week", if: () => true, title: "Soak beans overnight and keep the lid on",
    why: () => "A covered pot boils faster, and soaked beans soften in far less time.",
    first: "Put tomorrow’s beans in water before you sleep.", cut: () => ({ "cook-main": 0.94 }) },
  { id: "batch", category: "cooking", when: "week", if: (f) => f.cooking.refillFrequency === "weekly" || f.cooking.refillFrequency === "fortnightly", title: "Cook the week’s stew in one go",
    why: () => "You restock fuel often. One big pot uses much less than four small ones.",
    first: "Pick one day for stew and soup, then portion and freeze when there’s light.", cut: () => ({ "cook-main": 0.88 }) },
  { id: "gas-flame", category: "cooking", when: "week", if: (f) => uses(f, "gas-lpg"), title: "Look at the colour of your flame",
    why: () => "A blue flame is burning cleanly. Yellow means a blocked burner that wastes gas and blackens your pots.",
    first: "Clean the burner holes with a pin, and check the hose with soapy water for leaks.", cut: (f) => ({ [fuelLine(f, "gas-lpg")]: 0.96 }) },
  { id: "induction", category: "cooking", when: "bigger", if: (f) => goodGrid(f) && f.cooking.mainFuel !== "electric" && (f.home !== "room" || f.power.gridHoursPerDay === "most-day"), title: "Try an induction plate when there’s light",
    why: () => "You have supply for a good part of the day. Induction heats the pot and almost nothing else, and it gives off no fumes.",
    first: "Test your pots with a magnet. If it sticks, they’ll work.", cut: (f) => swapTo(f, "electric", 0.35) },

  /* ── Food ── */
  { id: "meat-swap", category: "food", when: "week", if: (f) => f.food.redMeatFrequency === "most-days", title: "Give beef three days off",
    why: () => "Beef or goat most days is likely the heaviest part of your plate. Chicken, fish, eggs and beans carry far less.",
    first: "Pick the three days now. Efo with smoked fish, beans and plantain, or egg stew all fill you up.", cut: () => ({ "red-meat": 0.57 }) },
  { id: "meat-once", category: "food", when: "week", if: (f) => f.food.redMeatFrequency === "few-week", title: "Swap one beef meal for fish or beans",
    why: () => "You don’t eat red meat every day, so one swap a week is a real part of it.",
    first: "Make it the same day each week, so nobody has to remember.", cut: () => ({ "red-meat": 0.67 }) },
  { id: "smaller-cut", category: "food", when: "week", if: (f) => f.food.redMeatFrequency !== "rarely", title: "Let the stew lead, and the meat follow",
    why: () => "Smaller pieces with more ugu, mushrooms or beans keep the taste with less meat in the pot.",
    first: "Cut the usual portion by a third next time and add something green.", cut: () => ({ "red-meat": 0.75 }) },
  { id: "no-food-waste", category: "food", when: "week", if: () => true, title: "Save the food you already have",
    why: (f) => (f.power.gridHoursPerDay === "almost-none" || f.power.gridHoursPerDay === "a-few" ? "With light coming and going, food spoils fast. Everything that was used to grow it is lost too." : "When food spoils, everything used to grow and move it is lost too."),
    first: (f) => (f.power.gridHoursPerDay === "almost-none" || f.power.gridHoursPerDay === "a-few" ? "Buy pepper, tomatoes and greens in smaller amounts, more often, or dry and fry them down." : "Cook what will spoil first, and freeze in small portions."), cut: () => ({ "other-food": 0.92, "red-meat": 0.94 }) },
  { id: "in-season", category: "food", when: "week", if: (f) => f.food.foodOrigin !== "mostly-local", title: "Eat what’s in season at the market",
    why: () => "Imported and frozen foods travel far and stay cold all the way. What’s in season here doesn’t.",
    first: "Ask your market woman what came in this week, and plan around it.", cut: () => ({ "other-food": 0.95 }) },
  { id: "local-staples", category: "food", when: "months", if: (f) => f.food.foodOrigin === "mostly-imported", title: "Trade some rice for yam, garri or millet",
    why: () => "Flooded rice fields give off methane. Yam, cassava, millet and sorghum grow here without that.",
    first: "Try one rice meal a week as yam, ofada, tuwo or acha.", cut: () => ({ "other-food": 0.94 }) },
  { id: "own-bowl", category: "food", when: "week", if: (f) => f.food.eatingOutFrequency !== "rarely", title: "Bring your own bowl",
    why: (f) => `You eat out ${f.food.eatingOutFrequency === "often" ? "most days" : "every week"}, and each takeaway pack is used once and thrown out.`,
    first: "Keep a flask or bowl in your bag or car, and ask them to serve into it.", cut: () => ({ "other-food": 0.98, waste: 0.96 }) },
  { id: "home-greens", category: "food", when: "months", if: (f) => !rents(f), title: "Grow your own ugu, pepper and scent leaf",
    why: (f) => `Your ${f.home} has room for a small bed. Greens picked at home never spoil on the way.`,
    first: "Start with three buckets of soil near the tap, before you dig anything.", cut: () => ({ "other-food": 0.98 }) },
  { id: "balcony-greens", category: "food", when: "months", if: rents, title: "Grow scent leaf and pepper in a pot",
    why: () => "You don’t need land. A sunny window or balcony is enough for the leaves you use most.",
    first: "Root a stem of scent leaf in water this week and plant it when it sprouts.", cut: () => ({ "other-food": 0.99 }) },

  /* ── Shopping ── */
  { id: "okrika", category: "goods", when: "months", if: (f) => f.goods.clothingSource !== "mostly-secondhand", title: "Go okrika first",
    why: (f) => `${f.goods.clothingSource === "mostly-new" ? "Most of your clothes are bought new" : "About half your clothes are bought new"}. A garment that already exists asks nothing new of the planet.`,
    first: "For the next thing you need, check okrika or a friend’s wardrobe before the shop.", cut: () => ({ clothes: 0.55 }) },
  { id: "tailor", category: "goods", when: "week", if: (f) => !!f.goods.clothingSource, title: "Take one thing to your tailor, not the bin",
    why: () => "A new zip or a better fit can give a good piece years more.", first: "Choose one thing you stopped wearing because of a small fault.", cut: () => ({ clothes: 0.85 }) },
  { id: "keep-phone", category: "goods", when: "bigger", if: (f) => f.goods.electronicsPerYear !== "none", title: "Keep your phone one more year",
    why: () => "Most of a phone’s footprint comes from making it, not from charging it.",
    first: "Change the battery or screen before you change the phone.", cut: () => ({ devices: 0.65 }) },
  { id: "uk-used", category: "goods", when: "bigger", if: (f) => f.goods.electronicsPerYear === "several", title: "Buy tested used electronics",
    why: () => "You bought several devices this year. A good used one saves making another from scratch.",
    first: "Buy from a seller who lets you test it and gives you a warranty.", cut: () => ({ devices: 0.6 }) },
  { id: "e-waste", category: "goods", when: "months", if: (f) => f.goods.electronicsPerYear !== "none", title: "Give dead electronics a proper ending",
    why: () => "Burning old boards and batteries releases lead and other poisons near homes.",
    first: "Gather old phones and batteries in one box, and take them to a registered e-waste collector.", good: "Keeps lead and toxic smoke out of your area" },

  /* ── Rubbish ── */
  { id: "sort-food", category: "waste", when: "months", if: (f) => f.waste.disposalMethod === "collected" || f.waste.disposalMethod === "dumped", title: (f) => (rents(f) ? "Keep food scraps in their own bucket" : "Start a compost corner"),
    why: () => "Yam peels and leftovers make methane when they rot under a heap of rubbish. On their own, with air, they become soil.",
    first: (f) => (rents(f) ? "Use a lidded bucket, and ask who near you keeps goats or a garden." : "Layer peels with dry leaves in a corner, and turn it once a week."), cut: () => ({ waste: 0.55 }) },
  { id: "stop-burning", category: "waste", when: "week", if: (f) => f.waste.disposalMethod === "burned", title: "Stop burning plastic",
    why: () => "The climate effect is small. The danger is what you and your neighbours breathe when nylon and plastic burn.",
    first: "Separate plastic and nylon today, and never put them on the fire.", good: "Clears toxic smoke from your air" },
  { id: "recycle", category: "waste", when: "week", if: (f) => f.waste.disposalMethod !== "sorted", title: "Keep bottles, cans and sachets apart",
    why: (f) => (lagos(f) || abuja(f) ? `${lagos(f) ? "Lagos" : "Abuja"} has collectors who take clean PET bottles, cans and cartons.` : "Clean bottles and cans can be made into something new, and they stay out of the gutters."),
    first: "Hang one extra bag in the kitchen for clean bottles and cans.", cut: () => ({ waste: 0.93 }) },
  { id: "drains", category: "waste", when: "week", if: (f) => f.waste.disposalMethod === "dumped", title: "Keep rubbish out of the gutter",
    why: () => "Blocked drains turn heavy rain into a flood at your own door.", first: "Bag it and keep it covered until it can be collected. Never leave it by the drain.", good: "Helps prevent flooding on your street" },
  { id: "cleansweep", category: "waste", when: "week", if: (f) => f.waste.disposalMethod === "dumped", title: "Report the heap on CleanSweep",
    why: () => "CleanSweep is Feexet’s app for reporting dumped rubbish and blocked drains, and for joining clean-ups.",
    first: "Take a clear photo of the heap and report where it is.", good: "Puts your street on the clean-up map" },
  { id: "teach", category: "waste", when: "months", if: (f) => f.waste.disposalMethod === "sorted", title: "Get your compound sorting too",
    why: () => "You already sort your waste. With your neighbours in, a collector has a reason to come to you.",
    first: "Set out two labelled bins where everyone passes, and tell people why.", good: "Turns one good home into many" },
];
