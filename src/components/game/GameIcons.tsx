import { 
    GiTreeBranch, // Gourd alternative if GiGourd doesn't exist? Let's check common names.
    GiCrab,
    GiShrimp,
    GiTropicalFish, // Or just GiFish 
    GiChicken, // Or GiRooster
    GiStagHead // Deer
} from 'react-icons/gi';
import { FaWineBottle } from "react-icons/fa"; // Bầu is actually a gourd/calabash, often used for wine.

// Let's refine choices:
// Bầu: The game refers to a Calabash. GiWaterBottle? GiAmphora? GiPorcelainVase?
// Cua: GiCrab
// Tôm: GiShrimp
// Cá: GiFishCorpse? No. GiTropicalFish.
// Gà: GiChicken or GiRooster.
// Nai: GiDeer or GiStagHead.

// I will use these:
// Bầu: GiAmphora (closest visual match to the gourd/vase shape in the game)
// Cua: GiCrab
// Tôm: GiShrimp
// Cá: GiTropicalFish
// Gà: GiChicken
// Nai: GiStagHead

export { GiAmphora as IconBau } from "react-icons/gi";
export { GiCrab as IconCua } from "react-icons/gi";
export { GiShrimp as IconTom } from "react-icons/gi";
export { GiTropicalFish as IconCa } from "react-icons/gi";
export { GiChicken as IconGa } from "react-icons/gi";
export { GiStagHead as IconNai } from "react-icons/gi";
