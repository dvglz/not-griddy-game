import type { Conference, Player, RoleTag, Tier } from "../game/types";

interface RawPlayer {
  name: string;
  teamId: string;
  conference: Conference;
  draftClass: number;
  talentScore: number;
  roleTags: RoleTag[];
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function toTier(talentScore: number): Tier {
  if (talentScore >= 25) return "S";
  if (talentScore >= 21) return "A";
  if (talentScore >= 17) return "B";
  if (talentScore >= 13) return "C";
  return "D";
}

const rawPlayers: RawPlayer[] = [
  { name: "Trae Young", teamId: "ATL", conference: "East", draftClass: 2018, talentScore: 26, roleTags: ["Guard"] },
  { name: "Dejounte Murray", teamId: "ATL", conference: "East", draftClass: 2016, talentScore: 21, roleTags: ["Guard"] },
  { name: "Jalen Johnson", teamId: "ATL", conference: "East", draftClass: 2021, talentScore: 17, roleTags: ["Wing"] },

  { name: "Jayson Tatum", teamId: "BOS", conference: "East", draftClass: 2017, talentScore: 28, roleTags: ["Wing"] },
  { name: "Jaylen Brown", teamId: "BOS", conference: "East", draftClass: 2016, talentScore: 25, roleTags: ["Wing"] },
  { name: "Derrick White", teamId: "BOS", conference: "East", draftClass: 2017, talentScore: 19, roleTags: ["Guard"] },

  { name: "Mikal Bridges", teamId: "BKN", conference: "East", draftClass: 2018, talentScore: 21, roleTags: ["Wing"] },
  { name: "Cam Thomas", teamId: "BKN", conference: "East", draftClass: 2021, talentScore: 17, roleTags: ["Guard"] },
  { name: "Nic Claxton", teamId: "BKN", conference: "East", draftClass: 2019, talentScore: 17, roleTags: ["Big"] },

  { name: "LaMelo Ball", teamId: "CHA", conference: "East", draftClass: 2020, talentScore: 23, roleTags: ["Guard"] },
  { name: "Miles Bridges", teamId: "CHA", conference: "East", draftClass: 2018, talentScore: 18, roleTags: ["Wing"] },
  { name: "Brandon Miller", teamId: "CHA", conference: "East", draftClass: 2023, talentScore: 18, roleTags: ["Wing"] },

  { name: "Zach LaVine", teamId: "CHI", conference: "East", draftClass: 2014, talentScore: 22, roleTags: ["Guard"] },
  { name: "DeMar DeRozan", teamId: "CHI", conference: "East", draftClass: 2009, talentScore: 20, roleTags: ["Wing"] },
  { name: "Coby White", teamId: "CHI", conference: "East", draftClass: 2019, talentScore: 17, roleTags: ["Guard"] },

  { name: "Donovan Mitchell", teamId: "CLE", conference: "East", draftClass: 2017, talentScore: 26, roleTags: ["Guard"] },
  { name: "Darius Garland", teamId: "CLE", conference: "East", draftClass: 2019, talentScore: 22, roleTags: ["Guard"] },
  { name: "Evan Mobley", teamId: "CLE", conference: "East", draftClass: 2021, talentScore: 20, roleTags: ["Big"] },

  { name: "Luka Doncic", teamId: "DAL", conference: "West", draftClass: 2018, talentScore: 30, roleTags: ["Guard"] },
  { name: "Kyrie Irving", teamId: "DAL", conference: "West", draftClass: 2011, talentScore: 25, roleTags: ["Guard"] },
  { name: "Dereck Lively II", teamId: "DAL", conference: "West", draftClass: 2023, talentScore: 16, roleTags: ["Big"] },

  { name: "Nikola Jokic", teamId: "DEN", conference: "West", draftClass: 2014, talentScore: 30, roleTags: ["Big"] },
  { name: "Jamal Murray", teamId: "DEN", conference: "West", draftClass: 2016, talentScore: 24, roleTags: ["Guard"] },
  { name: "Aaron Gordon", teamId: "DEN", conference: "West", draftClass: 2014, talentScore: 19, roleTags: ["Wing"] },

  { name: "Stephen Curry", teamId: "GSW", conference: "West", draftClass: 2009, talentScore: 29, roleTags: ["Guard"] },
  { name: "Klay Thompson", teamId: "GSW", conference: "West", draftClass: 2011, talentScore: 20, roleTags: ["Wing"] },
  { name: "Draymond Green", teamId: "GSW", conference: "West", draftClass: 2012, talentScore: 18, roleTags: ["Big"] },

  { name: "Alperen Sengun", teamId: "HOU", conference: "West", draftClass: 2021, talentScore: 22, roleTags: ["Big"] },
  { name: "Jalen Green", teamId: "HOU", conference: "West", draftClass: 2021, talentScore: 18, roleTags: ["Guard"] },
  { name: "Fred VanVleet", teamId: "HOU", conference: "West", draftClass: 2016, talentScore: 18, roleTags: ["Guard"] },

  { name: "Tyrese Haliburton", teamId: "IND", conference: "East", draftClass: 2020, talentScore: 26, roleTags: ["Guard"] },
  { name: "Pascal Siakam", teamId: "IND", conference: "East", draftClass: 2016, talentScore: 22, roleTags: ["Wing"] },
  { name: "Myles Turner", teamId: "IND", conference: "East", draftClass: 2015, talentScore: 18, roleTags: ["Big"] },

  { name: "Kawhi Leonard", teamId: "LAC", conference: "West", draftClass: 2011, talentScore: 27, roleTags: ["Wing"] },
  { name: "Paul George", teamId: "LAC", conference: "West", draftClass: 2010, talentScore: 24, roleTags: ["Wing"] },
  { name: "James Harden", teamId: "LAC", conference: "West", draftClass: 2009, talentScore: 22, roleTags: ["Guard"] },

  { name: "LeBron James", teamId: "LAL", conference: "West", draftClass: 2003, talentScore: 27, roleTags: ["Wing"] },
  { name: "Anthony Davis", teamId: "LAL", conference: "West", draftClass: 2012, talentScore: 27, roleTags: ["Big"] },
  { name: "Austin Reaves", teamId: "LAL", conference: "West", draftClass: 2021, talentScore: 18, roleTags: ["Guard"] },

  { name: "Ja Morant", teamId: "MEM", conference: "West", draftClass: 2019, talentScore: 25, roleTags: ["Guard"] },
  { name: "Jaren Jackson Jr", teamId: "MEM", conference: "West", draftClass: 2018, talentScore: 22, roleTags: ["Big"] },
  { name: "Desmond Bane", teamId: "MEM", conference: "West", draftClass: 2020, talentScore: 21, roleTags: ["Guard"] },

  { name: "Jimmy Butler", teamId: "MIA", conference: "East", draftClass: 2011, talentScore: 24, roleTags: ["Wing"] },
  { name: "Bam Adebayo", teamId: "MIA", conference: "East", draftClass: 2017, talentScore: 24, roleTags: ["Big"] },
  { name: "Tyler Herro", teamId: "MIA", conference: "East", draftClass: 2019, talentScore: 19, roleTags: ["Guard"] },

  { name: "Giannis Antetokounmpo", teamId: "MIL", conference: "East", draftClass: 2013, talentScore: 30, roleTags: ["Big"] },
  { name: "Damian Lillard", teamId: "MIL", conference: "East", draftClass: 2012, talentScore: 25, roleTags: ["Guard"] },
  { name: "Khris Middleton", teamId: "MIL", conference: "East", draftClass: 2012, talentScore: 19, roleTags: ["Wing"] },

  { name: "Anthony Edwards", teamId: "MIN", conference: "West", draftClass: 2020, talentScore: 27, roleTags: ["Wing"] },
  { name: "Karl-Anthony Towns", teamId: "MIN", conference: "West", draftClass: 2015, talentScore: 24, roleTags: ["Big"] },
  { name: "Rudy Gobert", teamId: "MIN", conference: "West", draftClass: 2013, talentScore: 20, roleTags: ["Big"] },

  { name: "Zion Williamson", teamId: "NOP", conference: "West", draftClass: 2019, talentScore: 24, roleTags: ["Big"] },
  { name: "Brandon Ingram", teamId: "NOP", conference: "West", draftClass: 2016, talentScore: 22, roleTags: ["Wing"] },
  { name: "CJ McCollum", teamId: "NOP", conference: "West", draftClass: 2013, talentScore: 19, roleTags: ["Guard"] },

  { name: "Jalen Brunson", teamId: "NYK", conference: "East", draftClass: 2018, talentScore: 26, roleTags: ["Guard"] },
  { name: "Julius Randle", teamId: "NYK", conference: "East", draftClass: 2014, talentScore: 22, roleTags: ["Big"] },
  { name: "OG Anunoby", teamId: "NYK", conference: "East", draftClass: 2017, talentScore: 20, roleTags: ["Wing"] },

  { name: "Shai Gilgeous-Alexander", teamId: "OKC", conference: "West", draftClass: 2018, talentScore: 29, roleTags: ["Guard"] },
  { name: "Jalen Williams", teamId: "OKC", conference: "West", draftClass: 2022, talentScore: 22, roleTags: ["Wing"] },
  { name: "Chet Holmgren", teamId: "OKC", conference: "West", draftClass: 2022, talentScore: 21, roleTags: ["Big"] },

  { name: "Paolo Banchero", teamId: "ORL", conference: "East", draftClass: 2022, talentScore: 23, roleTags: ["Wing"] },
  { name: "Franz Wagner", teamId: "ORL", conference: "East", draftClass: 2021, talentScore: 21, roleTags: ["Wing"] },
  { name: "Jalen Suggs", teamId: "ORL", conference: "East", draftClass: 2021, talentScore: 17, roleTags: ["Guard"] },

  { name: "Joel Embiid", teamId: "PHI", conference: "East", draftClass: 2014, talentScore: 29, roleTags: ["Big"] },
  { name: "Tyrese Maxey", teamId: "PHI", conference: "East", draftClass: 2020, talentScore: 24, roleTags: ["Guard"] },
  { name: "Kelly Oubre Jr", teamId: "PHI", conference: "East", draftClass: 2015, talentScore: 16, roleTags: ["Wing"] },

  { name: "Devin Booker", teamId: "PHX", conference: "West", draftClass: 2015, talentScore: 28, roleTags: ["Guard"] },
  { name: "Kevin Durant", teamId: "PHX", conference: "West", draftClass: 2007, talentScore: 28, roleTags: ["Wing"] },
  { name: "Bradley Beal", teamId: "PHX", conference: "West", draftClass: 2012, talentScore: 21, roleTags: ["Guard"] },

  { name: "Anfernee Simons", teamId: "POR", conference: "West", draftClass: 2018, talentScore: 18, roleTags: ["Guard"] },
  { name: "Jerami Grant", teamId: "POR", conference: "West", draftClass: 2014, talentScore: 19, roleTags: ["Wing"] },
  { name: "Deandre Ayton", teamId: "POR", conference: "West", draftClass: 2018, talentScore: 18, roleTags: ["Big"] },

  { name: "De'Aaron Fox", teamId: "SAC", conference: "West", draftClass: 2017, talentScore: 25, roleTags: ["Guard"] },
  { name: "Domantas Sabonis", teamId: "SAC", conference: "West", draftClass: 2016, talentScore: 24, roleTags: ["Big"] },
  { name: "Keegan Murray", teamId: "SAC", conference: "West", draftClass: 2022, talentScore: 19, roleTags: ["Wing"] },

  { name: "Victor Wembanyama", teamId: "SAS", conference: "West", draftClass: 2023, talentScore: 29, roleTags: ["Big"] },
  { name: "Devin Vassell", teamId: "SAS", conference: "West", draftClass: 2020, talentScore: 19, roleTags: ["Wing"] },
  { name: "Keldon Johnson", teamId: "SAS", conference: "West", draftClass: 2019, talentScore: 17, roleTags: ["Wing"] },

  { name: "Scottie Barnes", teamId: "TOR", conference: "East", draftClass: 2021, talentScore: 22, roleTags: ["Wing"] },
  { name: "RJ Barrett", teamId: "TOR", conference: "East", draftClass: 2019, talentScore: 18, roleTags: ["Wing"] },
  { name: "Immanuel Quickley", teamId: "TOR", conference: "East", draftClass: 2020, talentScore: 17, roleTags: ["Guard"] },

  { name: "Lauri Markkanen", teamId: "UTA", conference: "West", draftClass: 2017, talentScore: 23, roleTags: ["Big"] },
  { name: "Collin Sexton", teamId: "UTA", conference: "West", draftClass: 2018, talentScore: 17, roleTags: ["Guard"] },
  { name: "Walker Kessler", teamId: "UTA", conference: "West", draftClass: 2022, talentScore: 16, roleTags: ["Big"] },
];

export const PLAYERS: Player[] = rawPlayers.map((raw) => ({
  ...raw,
  id: `nba_${slugify(raw.name)}`,
  tier: toTier(raw.talentScore),
}));

export const PLAYER_BY_ID = new Map(PLAYERS.map((player) => [player.id, player]));

export const PLAYER_POOL_SIZE = PLAYERS.length;
