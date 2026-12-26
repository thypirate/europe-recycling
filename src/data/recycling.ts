export interface MunicipalYear {
  year: number;
  recyclingRate: number;
  totalTonnes: number;
  flags?: string; // Eurostat status letters, e.g. "b" for a break in time series
}

export interface CountryRecycling {
  country: string;
  code: string;
  lat: number;
  lng: number;
  recyclingRate: number | null; // percentage of municipal waste recycled/composted; null when unavailable
  totalTonnes: number | null; // thousand tonnes of municipal waste generated per year; null when unavailable
  plasticRate: number | null; // % of plastic waste recycled; null when unavailable
  paperRate: number | null; // % of paper/cardboard recycled; null when unavailable
  glassRate: number | null; // % of glass recycled; null when unavailable
  year: number; // reference year for municipal waste data
  municipalHistory?: MunicipalYear[]; // municipal recycling rate and tonnage by year
  materialYear: number | null; // packaging data year; null when the note is silent or unavailable
  municipalSourceUrl: string | null; // dataset for municipal rate and generation; null when unavailable
  packagingSourceUrl: string | null; // dataset for material rates; null when unavailable
  sourceNote?: string; // methodology caveat
}

const EUROSTAT_MUN =
  "https://ec.europa.eu/eurostat/databrowser/view/env_wasmun/default/table?lang=en";
const EUROSTAT_PKG =
  "https://ec.europa.eu/eurostat/databrowser/view/env_waspacr/default/table?lang=en";
const BAFU_WASTE_2023 =
  "https://www.bafu.admin.ch/dam/en/sd-web/ckykEi0fj6G1/abfallmengen_und_recycling_2023_im_ueberblick.pdf";

export const recyclingData: CountryRecycling[] = [
  {
    country: "Germany",
    code: "DE",
    lat: 51.16,
    lng: 10.45,
    recyclingRate: 69,
    totalTonnes: 51449,
    plasticRate: 51.3,
    paperRate: 86.8,
    glassRate: 79.8,
    year: 2024,
    municipalHistory: [{"year":1995,"recyclingRate":39.4,"totalTonnes":50894,"flags":"i"},{"year":1996,"recyclingRate":42.2,"totalTonnes":52544,"flags":"i"},{"year":1997,"recyclingRate":44.1,"totalTonnes":53966,"flags":"i"},{"year":1998,"recyclingRate":45.6,"totalTonnes":53058,"flags":"i"},{"year":1999,"recyclingRate":51.1,"totalTonnes":52373,"flags":"i"},{"year":2000,"recyclingRate":52.5,"totalTonnes":52810,"flags":"i"},{"year":2001,"recyclingRate":52.3,"totalTonnes":52075,"flags":"i"},{"year":2002,"recyclingRate":56.1,"totalTonnes":52772},{"year":2003,"recyclingRate":57.8,"totalTonnes":49622},{"year":2004,"recyclingRate":56.4,"totalTonnes":48434},{"year":2005,"recyclingRate":60.9,"totalTonnes":46555},{"year":2006,"recyclingRate":62.1,"totalTonnes":46426},{"year":2007,"recyclingRate":63.2,"totalTonnes":47887},{"year":2008,"recyclingRate":63.8,"totalTonnes":48367},{"year":2009,"recyclingRate":63.1,"totalTonnes":48466},{"year":2010,"recyclingRate":62.5,"totalTonnes":49237},{"year":2011,"recyclingRate":63,"totalTonnes":50237},{"year":2012,"recyclingRate":65.2,"totalTonnes":49759},{"year":2013,"recyclingRate":63.8,"totalTonnes":49570},{"year":2014,"recyclingRate":65.6,"totalTonnes":51102},{"year":2015,"recyclingRate":66.7,"totalTonnes":51625},{"year":2016,"recyclingRate":67.1,"totalTonnes":52133},{"year":2017,"recyclingRate":67.2,"totalTonnes":51790},{"year":2018,"recyclingRate":67.1,"totalTonnes":50260},{"year":2019,"recyclingRate":66.7,"totalTonnes":50612,"flags":"e"},{"year":2020,"recyclingRate":70.3,"totalTonnes":53322},{"year":2021,"recyclingRate":71.4,"totalTonnes":53871},{"year":2022,"recyclingRate":69.6,"totalTonnes":50606},{"year":2023,"recyclingRate":68.7,"totalTonnes":51045},{"year":2024,"recyclingRate":69,"totalTonnes":51449}],
    materialYear: 2024,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "Includes composting & digestion. Germany's Duales System underpins high rates.",
  },
  {
    country: "France",
    code: "FR",
    lat: 46.23,
    lng: 2.21,
    recyclingRate: 45.5,
    totalTonnes: 34484,
    plasticRate: 27.4,
    paperRate: 94.2,
    glassRate: 84.7,
    year: 2024,
    municipalHistory: [{"year":1995,"recyclingRate":17.7,"totalTonnes":28253},{"year":1996,"recyclingRate":18.7,"totalTonnes":28950},{"year":1997,"recyclingRate":20,"totalTonnes":29677},{"year":1998,"recyclingRate":21.8,"totalTonnes":30449},{"year":1999,"recyclingRate":22.9,"totalTonnes":30612},{"year":2000,"recyclingRate":24.5,"totalTonnes":31232},{"year":2001,"recyclingRate":26.1,"totalTonnes":32198},{"year":2002,"recyclingRate":27.3,"totalTonnes":32684},{"year":2003,"recyclingRate":28,"totalTonnes":31400},{"year":2004,"recyclingRate":29,"totalTonnes":32444},{"year":2005,"recyclingRate":29,"totalTonnes":33347},{"year":2006,"recyclingRate":30.7,"totalTonnes":33962,"flags":"e"},{"year":2007,"recyclingRate":32.3,"totalTonnes":34577},{"year":2008,"recyclingRate":33.8,"totalTonnes":34501,"flags":"e"},{"year":2009,"recyclingRate":35.3,"totalTonnes":34426},{"year":2010,"recyclingRate":36,"totalTonnes":34609,"flags":"e"},{"year":2011,"recyclingRate":36.8,"totalTonnes":34790},{"year":2012,"recyclingRate":37.7,"totalTonnes":34484,"flags":"e"},{"year":2013,"recyclingRate":38.7,"totalTonnes":34176},{"year":2014,"recyclingRate":39.7,"totalTonnes":34260,"flags":"e"},{"year":2015,"recyclingRate":40.7,"totalTonnes":34344},{"year":2016,"recyclingRate":39.7,"totalTonnes":36891,"flags":"e"},{"year":2017,"recyclingRate":40.2,"totalTonnes":37357,"flags":"e"},{"year":2018,"recyclingRate":40.7,"totalTonnes":37380,"flags":"e"},{"year":2019,"recyclingRate":41,"totalTonnes":37407,"flags":"e"},{"year":2020,"recyclingRate":39.3,"totalTonnes":36096,"flags":"e"},{"year":2021,"recyclingRate":40.9,"totalTonnes":38272,"flags":"e"},{"year":2022,"recyclingRate":40.1,"totalTonnes":36421,"flags":"e"},{"year":2023,"recyclingRate":40.3,"totalTonnes":36035,"flags":"e"},{"year":2024,"recyclingRate":45.5,"totalTonnes":34484,"flags":"b"}],
    materialYear: 2024,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "recyclingRate/totalTonnes: env_wasmun 2024. Material rates: env_waspacr 2024.",
  },
  {
    country: "Italy",
    code: "IT",
    lat: 41.87,
    lng: 12.57,
    recyclingRate: 52.3,
    totalTonnes: 29496,
    plasticRate: 50.1,
    paperRate: 92.2,
    glassRate: 80.3,
    year: 2024,
    municipalHistory: [{"year":1995,"recyclingRate":4.8,"totalTonnes":25780},{"year":1996,"recyclingRate":6.4,"totalTonnes":25960},{"year":1997,"recyclingRate":9.3,"totalTonnes":26605},{"year":1998,"recyclingRate":11,"totalTonnes":26846},{"year":1999,"recyclingRate":12.1,"totalTonnes":28364},{"year":2000,"recyclingRate":14.2,"totalTonnes":28959},{"year":2001,"recyclingRate":17.8,"totalTonnes":29409},{"year":2002,"recyclingRate":14.8,"totalTonnes":29864},{"year":2003,"recyclingRate":16.3,"totalTonnes":30035},{"year":2004,"recyclingRate":17.6,"totalTonnes":31150},{"year":2005,"recyclingRate":18.5,"totalTonnes":31668},{"year":2006,"recyclingRate":19.2,"totalTonnes":32516},{"year":2007,"recyclingRate":25,"totalTonnes":32536,"flags":"b"},{"year":2008,"recyclingRate":23.8,"totalTonnes":32461},{"year":2009,"recyclingRate":29.7,"totalTonnes":32107},{"year":2010,"recyclingRate":31,"totalTonnes":32440},{"year":2011,"recyclingRate":35.5,"totalTonnes":31386},{"year":2012,"recyclingRate":38.4,"totalTonnes":29994},{"year":2013,"recyclingRate":39.4,"totalTonnes":29573},{"year":2014,"recyclingRate":41.6,"totalTonnes":29652},{"year":2015,"recyclingRate":44.3,"totalTonnes":29524,"flags":"b"},{"year":2016,"recyclingRate":45.9,"totalTonnes":30112},{"year":2017,"recyclingRate":47.8,"totalTonnes":29572},{"year":2018,"recyclingRate":49.8,"totalTonnes":30165},{"year":2019,"recyclingRate":51.4,"totalTonnes":30023},{"year":2020,"recyclingRate":51.4,"totalTonnes":28945},{"year":2021,"recyclingRate":51.9,"totalTonnes":29254},{"year":2022,"recyclingRate":53.3,"totalTonnes":28692},{"year":2023,"recyclingRate":50.8,"totalTonnes":28840},{"year":2024,"recyclingRate":52.3,"totalTonnes":29496}],
    materialYear: 2024,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "recyclingRate/totalTonnes: env_wasmun 2024. Material rates: env_waspacr 2024.",
  },
  {
    country: "Spain",
    code: "ES",
    lat: 40.46,
    lng: -3.75,
    recyclingRate: 42.5,
    totalTonnes: 22292,
    plasticRate: 38.4,
    paperRate: 81.7,
    glassRate: 71.5,
    year: 2024,
    municipalHistory: [{"year":1995,"recyclingRate":7,"totalTonnes":20076},{"year":1996,"recyclingRate":7.8,"totalTonnes":21125},{"year":1997,"recyclingRate":8.4,"totalTonnes":22174},{"year":1998,"recyclingRate":9.2,"totalTonnes":22423},{"year":1999,"recyclingRate":14.2,"totalTonnes":24470},{"year":2000,"recyclingRate":18.4,"totalTonnes":26505},{"year":2001,"recyclingRate":21.4,"totalTonnes":26616},{"year":2002,"recyclingRate":29.3,"totalTonnes":26404},{"year":2003,"recyclingRate":28.7,"totalTonnes":27270},{"year":2004,"recyclingRate":30.9,"totalTonnes":25746},{"year":2005,"recyclingRate":31.4,"totalTonnes":25683},{"year":2006,"recyclingRate":31.2,"totalTonnes":26209},{"year":2007,"recyclingRate":30.6,"totalTonnes":26154},{"year":2008,"recyclingRate":39.7,"totalTonnes":25317},{"year":2009,"recyclingRate":33.2,"totalTonnes":25108},{"year":2010,"recyclingRate":29.2,"totalTonnes":23774},{"year":2011,"recyclingRate":26.7,"totalTonnes":22672},{"year":2012,"recyclingRate":29.8,"totalTonnes":21896},{"year":2013,"recyclingRate":32.5,"totalTonnes":21184},{"year":2014,"recyclingRate":30.8,"totalTonnes":20836},{"year":2015,"recyclingRate":30,"totalTonnes":21158},{"year":2016,"recyclingRate":33.9,"totalTonnes":21542},{"year":2017,"recyclingRate":36.1,"totalTonnes":22018},{"year":2018,"recyclingRate":34.8,"totalTonnes":22223},{"year":2019,"recyclingRate":37.9,"totalTonnes":22240},{"year":2020,"recyclingRate":40.4,"totalTonnes":21928},{"year":2021,"recyclingRate":43.7,"totalTonnes":22853},{"year":2022,"recyclingRate":43.1,"totalTonnes":23153},{"year":2023,"recyclingRate":43.3,"totalTonnes":22433,"flags":"p"},{"year":2024,"recyclingRate":42.5,"totalTonnes":22292,"flags":"e"}],
    materialYear: 2024,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "recyclingRate/totalTonnes: env_wasmun 2024. Material rates: env_waspacr 2024.",
  },
  {
    country: "Poland",
    code: "PL",
    lat: 51.92,
    lng: 19.15,
    recyclingRate: 31.1,
    totalTonnes: 14158,
    plasticRate: 56,
    paperRate: 78.1,
    glassRate: 59.2,
    year: 2024,
    municipalHistory: [{"year":1995,"recyclingRate":1.8,"totalTonnes":10985},{"year":1996,"recyclingRate":1.9,"totalTonnes":11621},{"year":1997,"recyclingRate":3,"totalTonnes":12183},{"year":1998,"recyclingRate":2,"totalTonnes":11827},{"year":1999,"recyclingRate":2,"totalTonnes":12317},{"year":2000,"recyclingRate":2.1,"totalTonnes":12226},{"year":2001,"recyclingRate":4.1,"totalTonnes":11109},{"year":2002,"recyclingRate":3.1,"totalTonnes":10509},{"year":2003,"recyclingRate":2.8,"totalTonnes":9925},{"year":2004,"recyclingRate":4.9,"totalTonnes":9759},{"year":2005,"recyclingRate":5.6,"totalTonnes":12169,"flags":"be"},{"year":2006,"recyclingRate":6.9,"totalTonnes":12235,"flags":"e"},{"year":2007,"recyclingRate":7.7,"totalTonnes":12264,"flags":"e"},{"year":2008,"recyclingRate":10.5,"totalTonnes":12194,"flags":"e"},{"year":2009,"recyclingRate":13.2,"totalTonnes":12053,"flags":"be"},{"year":2010,"recyclingRate":16.3,"totalTonnes":12032,"flags":"e"},{"year":2011,"recyclingRate":11.4,"totalTonnes":12129,"flags":"e"},{"year":2012,"recyclingRate":12,"totalTonnes":12084,"flags":"e"},{"year":2013,"recyclingRate":15.1,"totalTonnes":11295,"flags":"be"},{"year":2014,"recyclingRate":26.5,"totalTonnes":10330,"flags":"be"},{"year":2015,"recyclingRate":32.5,"totalTonnes":10863,"flags":"e"},{"year":2016,"recyclingRate":34.8,"totalTonnes":11654,"flags":"e"},{"year":2017,"recyclingRate":33.8,"totalTonnes":11969,"flags":"e"},{"year":2018,"recyclingRate":34.3,"totalTonnes":12485,"flags":"e"},{"year":2019,"recyclingRate":34.1,"totalTonnes":12753,"flags":"e"},{"year":2020,"recyclingRate":38.7,"totalTonnes":13117},{"year":2021,"recyclingRate":40.3,"totalTonnes":13674},{"year":2022,"recyclingRate":40.9,"totalTonnes":13420},{"year":2023,"recyclingRate":27.6,"totalTonnes":13448,"flags":"b"},{"year":2024,"recyclingRate":31.1,"totalTonnes":14158}],
    materialYear: 2024,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "recyclingRate/totalTonnes: env_wasmun 2024. Material rates: env_waspacr 2024.",
  },
  {
    country: "Netherlands",
    code: "NL",
    lat: 52.13,
    lng: 5.29,
    recyclingRate: 58,
    totalTonnes: 8504,
    plasticRate: 48.6,
    paperRate: 88.9,
    glassRate: 77.6,
    year: 2024,
    municipalHistory: [{"year":1995,"recyclingRate":39.7,"totalTonnes":8337},{"year":1996,"recyclingRate":41.5,"totalTonnes":8565},{"year":1997,"recyclingRate":43.6,"totalTonnes":8986},{"year":1998,"recyclingRate":43.9,"totalTonnes":9069},{"year":1999,"recyclingRate":43.8,"totalTonnes":9205},{"year":2000,"recyclingRate":44.1,"totalTonnes":9529},{"year":2001,"recyclingRate":43.7,"totalTonnes":9550},{"year":2002,"recyclingRate":45.3,"totalTonnes":9684},{"year":2003,"recyclingRate":45.6,"totalTonnes":9504},{"year":2004,"recyclingRate":46.9,"totalTonnes":9746},{"year":2005,"recyclingRate":46.7,"totalTonnes":9769},{"year":2006,"recyclingRate":46.8,"totalTonnes":9761},{"year":2007,"recyclingRate":48.3,"totalTonnes":9922},{"year":2008,"recyclingRate":48.4,"totalTonnes":9868,"flags":"b"},{"year":2009,"recyclingRate":49.1,"totalTonnes":9738},{"year":2010,"recyclingRate":49.2,"totalTonnes":9484},{"year":2011,"recyclingRate":49.1,"totalTonnes":9479},{"year":2012,"recyclingRate":49.4,"totalTonnes":9203},{"year":2013,"recyclingRate":49.8,"totalTonnes":8840},{"year":2014,"recyclingRate":50.9,"totalTonnes":8894},{"year":2015,"recyclingRate":51.8,"totalTonnes":8866},{"year":2016,"recyclingRate":53.5,"totalTonnes":8861},{"year":2017,"recyclingRate":54.6,"totalTonnes":8792},{"year":2018,"recyclingRate":55.9,"totalTonnes":8806},{"year":2019,"recyclingRate":56.9,"totalTonnes":8806},{"year":2020,"recyclingRate":57,"totalTonnes":9300},{"year":2021,"recyclingRate":57.8,"totalTonnes":9003,"flags":"p"},{"year":2022,"recyclingRate":57.6,"totalTonnes":8365,"flags":"p"},{"year":2023,"recyclingRate":57.9,"totalTonnes":8316},{"year":2024,"recyclingRate":58,"totalTonnes":8504}],
    materialYear: 2024,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "recyclingRate/totalTonnes: env_wasmun 2024. Material rates: env_waspacr 2024.",
  },
  {
    country: "Belgium",
    code: "BE",
    lat: 50.5,
    lng: 4.47,
    recyclingRate: 56.6,
    totalTonnes: 8282,
    plasticRate: 58.2,
    paperRate: 89.2,
    glassRate: 98.1,
    year: 2024,
    municipalHistory: [{"year":1995,"recyclingRate":19.1,"totalTonnes":4613},{"year":1996,"recyclingRate":25.2,"totalTonnes":4567},{"year":1997,"recyclingRate":34.4,"totalTonnes":4650},{"year":1998,"recyclingRate":41.9,"totalTonnes":4603},{"year":1999,"recyclingRate":46.1,"totalTonnes":4702},{"year":2000,"recyclingRate":49.7,"totalTonnes":4831},{"year":2001,"recyclingRate":50.4,"totalTonnes":4802},{"year":2002,"recyclingRate":51.5,"totalTonnes":4981},{"year":2003,"recyclingRate":52.9,"totalTonnes":4824},{"year":2004,"recyclingRate":53.5,"totalTonnes":5059},{"year":2005,"recyclingRate":55.6,"totalTonnes":5052},{"year":2006,"recyclingRate":56.1,"totalTonnes":5115},{"year":2007,"recyclingRate":56.8,"totalTonnes":5243},{"year":2008,"recyclingRate":52.7,"totalTonnes":5141},{"year":2009,"recyclingRate":53.9,"totalTonnes":5042},{"year":2010,"recyclingRate":54.8,"totalTonnes":4972},{"year":2011,"recyclingRate":54.4,"totalTonnes":5023},{"year":2012,"recyclingRate":53.4,"totalTonnes":4944},{"year":2013,"recyclingRate":52.8,"totalTonnes":4867},{"year":2014,"recyclingRate":53.8,"totalTonnes":4762},{"year":2015,"recyclingRate":53.5,"totalTonnes":4643},{"year":2016,"recyclingRate":53.5,"totalTonnes":4746},{"year":2017,"recyclingRate":53.9,"totalTonnes":4672},{"year":2018,"recyclingRate":54.4,"totalTonnes":4677},{"year":2019,"recyclingRate":54.7,"totalTonnes":4779},{"year":2020,"recyclingRate":51.4,"totalTonnes":8408},{"year":2021,"recyclingRate":55.5,"totalTonnes":8753},{"year":2022,"recyclingRate":54.7,"totalTonnes":8055},{"year":2023,"recyclingRate":55.8,"totalTonnes":8104},{"year":2024,"recyclingRate":56.6,"totalTonnes":8282}],
    materialYear: 2024,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote: "recyclingRate/totalTonnes: env_wasmun 2024. Material rates: env_waspacr 2024.",
  },
  {
    country: "Greece",
    code: "EL",
    lat: 39.07,
    lng: 21.82,
    recyclingRate: 17.5,
    totalTonnes: 5532,
    plasticRate: 33.6,
    paperRate: 75.4,
    glassRate: 21.4,
    year: 2024,
    municipalHistory: [{"year":1997,"recyclingRate":9.2,"totalTonnes":3900},{"year":1998,"recyclingRate":8.9,"totalTonnes":4082},{"year":1999,"recyclingRate":8.9,"totalTonnes":4264},{"year":2000,"recyclingRate":8.8,"totalTonnes":4447},{"year":2001,"recyclingRate":8.8,"totalTonnes":4559},{"year":2002,"recyclingRate":8.8,"totalTonnes":4640},{"year":2003,"recyclingRate":8.1,"totalTonnes":4710},{"year":2004,"recyclingRate":10.1,"totalTonnes":4782},{"year":2005,"recyclingRate":11.8,"totalTonnes":4853},{"year":2006,"recyclingRate":12.8,"totalTonnes":4927},{"year":2007,"recyclingRate":20,"totalTonnes":5002},{"year":2008,"recyclingRate":17.7,"totalTonnes":5077},{"year":2009,"recyclingRate":18.9,"totalTonnes":5154},{"year":2010,"recyclingRate":17.1,"totalTonnes":5917},{"year":2011,"recyclingRate":17.8,"totalTonnes":5586},{"year":2012,"recyclingRate":17,"totalTonnes":5463},{"year":2013,"recyclingRate":15.8,"totalTonnes":5284},{"year":2014,"recyclingRate":15.4,"totalTonnes":5315},{"year":2015,"recyclingRate":15.8,"totalTonnes":5277},{"year":2016,"recyclingRate":17.2,"totalTonnes":5367},{"year":2017,"recyclingRate":18.9,"totalTonnes":5415},{"year":2018,"recyclingRate":20.1,"totalTonnes":5523},{"year":2019,"recyclingRate":21,"totalTonnes":5613},{"year":2020,"recyclingRate":18.1,"totalTonnes":5335,"flags":"b"},{"year":2021,"recyclingRate":17.5,"totalTonnes":5381},{"year":2022,"recyclingRate":17.3,"totalTonnes":5420},{"year":2023,"recyclingRate":17.4,"totalTonnes":5440},{"year":2024,"recyclingRate":17.5,"totalTonnes":5532}],
    materialYear: 2024,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "Landfill still dominates; among the lowest recycling rates in the EU.",
  },
  {
    country: "Czechia",
    code: "CZ",
    lat: 49.82,
    lng: 15.47,
    recyclingRate: 44.4,
    totalTonnes: 6365,
    plasticRate: 53.7,
    paperRate: 98.5,
    glassRate: 83.4,
    year: 2024,
    municipalHistory: [{"year":1995,"recyclingRate":0,"totalTonnes":3120},{"year":1996,"recyclingRate":0,"totalTonnes":3200},{"year":1997,"recyclingRate":0,"totalTonnes":3280},{"year":1998,"recyclingRate":0.6,"totalTonnes":3017},{"year":1999,"recyclingRate":0.9,"totalTonnes":3365},{"year":2000,"recyclingRate":0.9,"totalTonnes":3434},{"year":2001,"recyclingRate":0.9,"totalTonnes":2798,"flags":"b"},{"year":2002,"recyclingRate":0.9,"totalTonnes":2845},{"year":2003,"recyclingRate":0.9,"totalTonnes":2857},{"year":2004,"recyclingRate":5.5,"totalTonnes":2841,"flags":"be"},{"year":2005,"recyclingRate":6.2,"totalTonnes":2954,"flags":"e"},{"year":2006,"recyclingRate":7.4,"totalTonnes":3039,"flags":"e"},{"year":2007,"recyclingRate":10.1,"totalTonnes":3025,"flags":"e"},{"year":2008,"recyclingRate":10.4,"totalTonnes":3176,"flags":"e"},{"year":2009,"recyclingRate":12.4,"totalTonnes":3310,"flags":"e"},{"year":2010,"recyclingRate":15.8,"totalTonnes":3334,"flags":"e"},{"year":2011,"recyclingRate":16.9,"totalTonnes":3358,"flags":"e"},{"year":2012,"recyclingRate":23.2,"totalTonnes":3233,"flags":"e"},{"year":2013,"recyclingRate":24.2,"totalTonnes":3228,"flags":"e"},{"year":2014,"recyclingRate":25.4,"totalTonnes":3261,"flags":"e"},{"year":2015,"recyclingRate":29.7,"totalTonnes":3337,"flags":"e"},{"year":2016,"recyclingRate":33.6,"totalTonnes":3580,"flags":"e"},{"year":2017,"recyclingRate":32.1,"totalTonnes":5177,"flags":"b"},{"year":2018,"recyclingRate":32.2,"totalTonnes":5248},{"year":2019,"recyclingRate":33.3,"totalTonnes":5338},{"year":2020,"recyclingRate":40.5,"totalTonnes":5814},{"year":2021,"recyclingRate":43.3,"totalTonnes":5991},{"year":2022,"recyclingRate":41.4,"totalTonnes":5854},{"year":2023,"recyclingRate":43.5,"totalTonnes":5840},{"year":2024,"recyclingRate":44.4,"totalTonnes":6365}],
    materialYear: 2024,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote: "recyclingRate/totalTonnes: env_wasmun 2024. Material rates: env_waspacr 2024.",
  },
  {
    country: "Portugal",
    code: "PT",
    lat: 39.4,
    lng: -8.22,
    recyclingRate: 32.9,
    totalTonnes: 5552,
    plasticRate: 42.7,
    paperRate: 66.7,
    glassRate: 61.4,
    year: 2024,
    municipalHistory: [{"year":1995,"recyclingRate":9.7,"totalTonnes":3529},{"year":1996,"recyclingRate":9.7,"totalTonnes":3740},{"year":1997,"recyclingRate":9.9,"totalTonnes":4013},{"year":1998,"recyclingRate":10.3,"totalTonnes":4198},{"year":1999,"recyclingRate":10.7,"totalTonnes":4427},{"year":2000,"recyclingRate":10.5,"totalTonnes":4705},{"year":2001,"recyclingRate":11.9,"totalTonnes":4709},{"year":2002,"recyclingRate":7.6,"totalTonnes":4595,"flags":"b"},{"year":2003,"recyclingRate":10.9,"totalTonnes":4693},{"year":2004,"recyclingRate":13.5,"totalTonnes":4665},{"year":2005,"recyclingRate":15.2,"totalTonnes":4745},{"year":2006,"recyclingRate":15.9,"totalTonnes":4898},{"year":2007,"recyclingRate":17.1,"totalTonnes":4967,"flags":"b"},{"year":2008,"recyclingRate":17.3,"totalTonnes":5472},{"year":2009,"recyclingRate":19.5,"totalTonnes":5496},{"year":2010,"recyclingRate":18.7,"totalTonnes":5457},{"year":2011,"recyclingRate":20.1,"totalTonnes":5178},{"year":2012,"recyclingRate":26.1,"totalTonnes":4766},{"year":2013,"recyclingRate":25.8,"totalTonnes":4598},{"year":2014,"recyclingRate":30.4,"totalTonnes":4710},{"year":2015,"recyclingRate":29.8,"totalTonnes":4769,"flags":"b"},{"year":2016,"recyclingRate":30.9,"totalTonnes":4891},{"year":2017,"recyclingRate":29.1,"totalTonnes":5007},{"year":2018,"recyclingRate":29.1,"totalTonnes":5213},{"year":2019,"recyclingRate":28.9,"totalTonnes":5281},{"year":2020,"recyclingRate":26.8,"totalTonnes":5279},{"year":2021,"recyclingRate":30.4,"totalTonnes":5311},{"year":2022,"recyclingRate":30.2,"totalTonnes":5323},{"year":2023,"recyclingRate":30.6,"totalTonnes":5338},{"year":2024,"recyclingRate":32.9,"totalTonnes":5552}],
    materialYear: 2024,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "Recycling rate from env_wasmun (municipal waste); packaging rates from env_waspacr.",
  },
  {
    country: "Sweden",
    code: "SE",
    lat: 60.13,
    lng: 18.64,
    recyclingRate: 46.1,
    totalTonnes: 4513,
    plasticRate: 21.8,
    paperRate: 99.5,
    glassRate: 98.7,
    year: 2024,
    municipalHistory: [{"year":1995,"recyclingRate":26.3,"totalTonnes":3405},{"year":1996,"recyclingRate":30.4,"totalTonnes":3458},{"year":1997,"recyclingRate":32.6,"totalTonnes":3678},{"year":1998,"recyclingRate":35.3,"totalTonnes":3839},{"year":1999,"recyclingRate":37.5,"totalTonnes":3774},{"year":2000,"recyclingRate":38.5,"totalTonnes":3773},{"year":2001,"recyclingRate":39,"totalTonnes":3907},{"year":2002,"recyclingRate":39.7,"totalTonnes":4149},{"year":2003,"recyclingRate":41.3,"totalTonnes":4159},{"year":2004,"recyclingRate":43.9,"totalTonnes":4143},{"year":2005,"recyclingRate":44.6,"totalTonnes":4321},{"year":2006,"recyclingRate":47.7,"totalTonnes":4461},{"year":2007,"recyclingRate":46.7,"totalTonnes":4460},{"year":2008,"recyclingRate":45.6,"totalTonnes":4476},{"year":2009,"recyclingRate":49.2,"totalTonnes":4390},{"year":2010,"recyclingRate":47.8,"totalTonnes":4140},{"year":2011,"recyclingRate":47,"totalTonnes":4278},{"year":2012,"recyclingRate":46.9,"totalTonnes":4324},{"year":2013,"recyclingRate":48.2,"totalTonnes":4371},{"year":2014,"recyclingRate":49.3,"totalTonnes":4295},{"year":2015,"recyclingRate":47.6,"totalTonnes":4422},{"year":2016,"recyclingRate":48.4,"totalTonnes":4439},{"year":2017,"recyclingRate":46.8,"totalTonnes":4551},{"year":2018,"recyclingRate":45.8,"totalTonnes":4416},{"year":2019,"recyclingRate":46.6,"totalTonnes":4611},{"year":2020,"recyclingRate":38.3,"totalTonnes":4460,"flags":"b"},{"year":2021,"recyclingRate":39.5,"totalTonnes":4352},{"year":2022,"recyclingRate":39.7,"totalTonnes":4139},{"year":2023,"recyclingRate":39.4,"totalTonnes":4134},{"year":2024,"recyclingRate":46.1,"totalTonnes":4513,"flags":"b"}],
    materialYear: 2024,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "The rate includes composting and digestion. About half of the waste goes to energy recovery, which does not count as recycling (env_wasmun 2024).",
  },
  {
    country: "Hungary",
    code: "HU",
    lat: 47.16,
    lng: 19.5,
    recyclingRate: 33.6,
    totalTonnes: 3957,
    plasticRate: 27.6,
    paperRate: 67.8,
    glassRate: 29.8,
    year: 2024,
    municipalHistory: [{"year":1995,"recyclingRate":1.6,"totalTonnes":4752},{"year":1996,"recyclingRate":1.6,"totalTonnes":4834},{"year":1997,"recyclingRate":1.6,"totalTonnes":5016},{"year":1998,"recyclingRate":1.6,"totalTonnes":4976},{"year":1999,"recyclingRate":1.6,"totalTonnes":4943},{"year":2000,"recyclingRate":1.6,"totalTonnes":4552,"flags":"b"},{"year":2001,"recyclingRate":1.6,"totalTonnes":4603},{"year":2002,"recyclingRate":2.5,"totalTonnes":4646},{"year":2003,"recyclingRate":3.5,"totalTonnes":4700},{"year":2004,"recyclingRate":11.8,"totalTonnes":4592,"flags":"b"},{"year":2005,"recyclingRate":9.6,"totalTonnes":4646},{"year":2006,"recyclingRate":10.4,"totalTonnes":4711},{"year":2007,"recyclingRate":12.1,"totalTonnes":4594},{"year":2008,"recyclingRate":15.2,"totalTonnes":4553},{"year":2009,"recyclingRate":15.4,"totalTonnes":4312},{"year":2010,"recyclingRate":19.6,"totalTonnes":4033},{"year":2011,"recyclingRate":22,"totalTonnes":3809},{"year":2012,"recyclingRate":25.5,"totalTonnes":3988},{"year":2013,"recyclingRate":26.4,"totalTonnes":3738},{"year":2014,"recyclingRate":30.5,"totalTonnes":3795},{"year":2015,"recyclingRate":32.2,"totalTonnes":3712},{"year":2016,"recyclingRate":34.7,"totalTonnes":3721},{"year":2017,"recyclingRate":35,"totalTonnes":3768},{"year":2018,"recyclingRate":37.4,"totalTonnes":3729},{"year":2019,"recyclingRate":35.9,"totalTonnes":3780},{"year":2020,"recyclingRate":32,"totalTonnes":3931},{"year":2021,"recyclingRate":34.9,"totalTonnes":4042},{"year":2022,"recyclingRate":32.8,"totalTonnes":3911},{"year":2023,"recyclingRate":33.4,"totalTonnes":4115},{"year":2024,"recyclingRate":33.6,"totalTonnes":3957}],
    materialYear: 2022,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "recyclingRate/totalTonnes: env_wasmun 2024. Material rates: env_waspacr 2022.",
  },
  {
    country: "Austria",
    code: "AT",
    lat: 47.51,
    lng: 14.55,
    recyclingRate: 60.7,
    totalTonnes: 7116,
    plasticRate: 27.9,
    paperRate: 80.9,
    glassRate: 84.7,
    year: 2024,
    municipalHistory: [{"year":1995,"recyclingRate":50.5,"totalTonnes":3476},{"year":1996,"recyclingRate":62.1,"totalTonnes":4110,"flags":"b"},{"year":1997,"recyclingRate":63.5,"totalTonnes":4241},{"year":1998,"recyclingRate":64.4,"totalTonnes":4240},{"year":1999,"recyclingRate":63.5,"totalTonnes":4496},{"year":2000,"recyclingRate":63.4,"totalTonnes":4646},{"year":2001,"recyclingRate":64.3,"totalTonnes":4634,"flags":"e"},{"year":2002,"recyclingRate":62.5,"totalTonnes":4914,"flags":"e"},{"year":2003,"recyclingRate":64.2,"totalTonnes":4932,"flags":"e"},{"year":2004,"recyclingRate":57.4,"totalTonnes":4687},{"year":2005,"recyclingRate":58.3,"totalTonnes":4732,"flags":"e"},{"year":2006,"recyclingRate":59.2,"totalTonnes":4933},{"year":2007,"recyclingRate":60.2,"totalTonnes":4951},{"year":2008,"recyclingRate":63.2,"totalTonnes":4997},{"year":2009,"recyclingRate":61.9,"totalTonnes":4921},{"year":2010,"recyclingRate":59.4,"totalTonnes":4701},{"year":2011,"recyclingRate":56.7,"totalTonnes":4807},{"year":2012,"recyclingRate":57.7,"totalTonnes":4883},{"year":2013,"recyclingRate":57.7,"totalTonnes":4905},{"year":2014,"recyclingRate":56.3,"totalTonnes":4833},{"year":2015,"recyclingRate":56.9,"totalTonnes":4836},{"year":2016,"recyclingRate":57.6,"totalTonnes":4928},{"year":2017,"recyclingRate":57.8,"totalTonnes":5018},{"year":2018,"recyclingRate":57.7,"totalTonnes":5119},{"year":2019,"recyclingRate":58.2,"totalTonnes":5220},{"year":2020,"recyclingRate":62.3,"totalTonnes":7438,"flags":"b"},{"year":2021,"recyclingRate":62.5,"totalTonnes":7476},{"year":2022,"recyclingRate":62.6,"totalTonnes":7261},{"year":2023,"recyclingRate":62.8,"totalTonnes":7142},{"year":2024,"recyclingRate":60.7,"totalTonnes":7116}],
    materialYear: 2024,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "recyclingRate/totalTonnes: env_wasmun 2024. Material rates: env_waspacr 2024.",
  },
  {
    country: "Bulgaria",
    code: "BG",
    lat: 42.73,
    lng: 25.49,
    recyclingRate: 21.8,
    totalTonnes: 3192,
    plasticRate: 39.5,
    paperRate: 96.5,
    glassRate: 72.8,
    year: 2024,
    municipalHistory: [{"year":1995,"recyclingRate":0,"totalTonnes":5838},{"year":1996,"recyclingRate":0,"totalTonnes":5165},{"year":1997,"recyclingRate":0,"totalTonnes":4809},{"year":1998,"recyclingRate":15.9,"totalTonnes":4880,"flags":"e"},{"year":1999,"recyclingRate":15.7,"totalTonnes":4910,"flags":"e"},{"year":2000,"recyclingRate":15.5,"totalTonnes":4998,"flags":"e"},{"year":2001,"recyclingRate":16.1,"totalTonnes":4773,"flags":"e"},{"year":2002,"recyclingRate":16.3,"totalTonnes":4715,"flags":"e"},{"year":2003,"recyclingRate":16.5,"totalTonnes":4690,"flags":"e"},{"year":2004,"recyclingRate":17.2,"totalTonnes":4619,"flags":"be"},{"year":2005,"recyclingRate":18.3,"totalTonnes":4502,"flags":"e"},{"year":2006,"recyclingRate":19.1,"totalTonnes":4387,"flags":"e"},{"year":2007,"recyclingRate":20.6,"totalTonnes":4172,"flags":"e"},{"year":2008,"recyclingRate":19.4,"totalTonnes":4486,"flags":"e"},{"year":2009,"recyclingRate":19.9,"totalTonnes":4449,"flags":"e"},{"year":2010,"recyclingRate":24.5,"totalTonnes":4094},{"year":2011,"recyclingRate":26.2,"totalTonnes":3732},{"year":2012,"recyclingRate":25,"totalTonnes":3364},{"year":2013,"recyclingRate":28.5,"totalTonnes":3135},{"year":2014,"recyclingRate":23.1,"totalTonnes":3192},{"year":2015,"recyclingRate":29.4,"totalTonnes":3011},{"year":2016,"recyclingRate":31.8,"totalTonnes":2881},{"year":2017,"recyclingRate":34.6,"totalTonnes":3080},{"year":2018,"recyclingRate":31.5,"totalTonnes":2862},{"year":2019,"recyclingRate":34.6,"totalTonnes":3080,"flags":"i"},{"year":2020,"recyclingRate":35.2,"totalTonnes":2829},{"year":2021,"recyclingRate":28.2,"totalTonnes":3058},{"year":2022,"recyclingRate":24.6,"totalTonnes":3157},{"year":2023,"recyclingRate":16.7,"totalTonnes":3156},{"year":2024,"recyclingRate":21.8,"totalTonnes":3192}],
    materialYear: 2022,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote: "recyclingRate/totalTonnes: env_wasmun 2024. Material rates: env_waspacr 2022.",
  },
  {
    country: "Denmark",
    code: "DK",
    lat: 56.26,
    lng: 9.5,
    recyclingRate: 46.2,
    totalTonnes: 4533,
    plasticRate: 22.5,
    paperRate: 58.2,
    glassRate: 66.8,
    year: 2024,
    municipalHistory: [{"year":1995,"recyclingRate":25.2,"totalTonnes":2725,"flags":"be"},{"year":1996,"recyclingRate":37,"totalTonnes":3253},{"year":1997,"recyclingRate":35.4,"totalTonnes":3104},{"year":1998,"recyclingRate":36,"totalTonnes":3141},{"year":1999,"recyclingRate":38.9,"totalTonnes":3329},{"year":2000,"recyclingRate":37.1,"totalTonnes":3546},{"year":2001,"recyclingRate":36.1,"totalTonnes":3519},{"year":2002,"recyclingRate":37.6,"totalTonnes":3568},{"year":2003,"recyclingRate":40.9,"totalTonnes":3618},{"year":2004,"recyclingRate":41,"totalTonnes":3757},{"year":2005,"recyclingRate":41,"totalTonnes":3990},{"year":2006,"recyclingRate":41.8,"totalTonnes":4021},{"year":2007,"recyclingRate":44.2,"totalTonnes":4313},{"year":2008,"recyclingRate":47.9,"totalTonnes":4560},{"year":2009,"recyclingRate":48.8,"totalTonnes":4206,"flags":"e"},{"year":2011,"recyclingRate":42.4,"totalTonnes":4803,"flags":"b"},{"year":2012,"recyclingRate":42.5,"totalTonnes":4508},{"year":2013,"recyclingRate":43.3,"totalTonnes":4564},{"year":2014,"recyclingRate":45.4,"totalTonnes":4558},{"year":2015,"recyclingRate":47.4,"totalTonnes":4671},{"year":2016,"recyclingRate":48.3,"totalTonnes":4757},{"year":2017,"recyclingRate":47.6,"totalTonnes":4728},{"year":2018,"recyclingRate":49.9,"totalTonnes":4715},{"year":2019,"recyclingRate":51.5,"totalTonnes":4907},{"year":2020,"recyclingRate":45,"totalTonnes":4744},{"year":2021,"recyclingRate":49,"totalTonnes":4688},{"year":2022,"recyclingRate":50.3,"totalTonnes":4478},{"year":2023,"recyclingRate":46.6,"totalTonnes":4513},{"year":2024,"recyclingRate":46.2,"totalTonnes":4533}],
    materialYear: 2024,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "recyclingRate/totalTonnes: env_wasmun 2024. Material rates: env_waspacr 2024.",
  },
  {
    country: "Finland",
    code: "FI",
    lat: 61.92,
    lng: 25.75,
    recyclingRate: 47.9,
    totalTonnes: 2570,
    plasticRate: 26.9,
    paperRate: 88.5,
    glassRate: 84.5,
    year: 2024,
    municipalHistory: [{"year":1995,"recyclingRate":33.6,"totalTonnes":2109},{"year":1996,"recyclingRate":33.6,"totalTonnes":2100},{"year":1997,"recyclingRate":33.6,"totalTonnes":2300},{"year":1998,"recyclingRate":33.6,"totalTonnes":2400},{"year":1999,"recyclingRate":33.6,"totalTonnes":2500},{"year":2000,"recyclingRate":33.6,"totalTonnes":2600},{"year":2001,"recyclingRate":33.6,"totalTonnes":2412},{"year":2002,"recyclingRate":33.6,"totalTonnes":2384},{"year":2003,"recyclingRate":33.6,"totalTonnes":2428},{"year":2004,"recyclingRate":33.6,"totalTonnes":2453},{"year":2005,"recyclingRate":33.6,"totalTonnes":2506},{"year":2006,"recyclingRate":33.6,"totalTonnes":2600},{"year":2007,"recyclingRate":35.6,"totalTonnes":2675},{"year":2008,"recyclingRate":34.3,"totalTonnes":2768},{"year":2009,"recyclingRate":35.9,"totalTonnes":2562},{"year":2010,"recyclingRate":32.8,"totalTonnes":2519},{"year":2011,"recyclingRate":34.8,"totalTonnes":2719},{"year":2012,"recyclingRate":33.3,"totalTonnes":2738},{"year":2013,"recyclingRate":32.5,"totalTonnes":2682},{"year":2014,"recyclingRate":32.5,"totalTonnes":2630},{"year":2015,"recyclingRate":40.6,"totalTonnes":2738,"flags":"b"},{"year":2016,"recyclingRate":42.1,"totalTonnes":2768},{"year":2017,"recyclingRate":40.5,"totalTonnes":2812},{"year":2018,"recyclingRate":42.3,"totalTonnes":3041},{"year":2019,"recyclingRate":43.5,"totalTonnes":3123},{"year":2020,"recyclingRate":42.1,"totalTonnes":3370},{"year":2021,"recyclingRate":39,"totalTonnes":3491},{"year":2022,"recyclingRate":43.7,"totalTonnes":2898},{"year":2023,"recyclingRate":44.8,"totalTonnes":2612},{"year":2024,"recyclingRate":47.9,"totalTonnes":2570}],
    materialYear: 2024,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "recyclingRate/totalTonnes: env_wasmun 2024. Material rates: env_waspacr 2024.",
  },
  {
    country: "Slovakia",
    code: "SK",
    lat: 48.67,
    lng: 19.7,
    recyclingRate: 50.7,
    totalTonnes: 2649,
    plasticRate: 48.6,
    paperRate: 78,
    glassRate: 78.7,
    year: 2024,
    municipalHistory: [{"year":1995,"recyclingRate":2.8,"totalTonnes":1580,"flags":"i"},{"year":1996,"recyclingRate":2.8,"totalTonnes":1479,"flags":"i"},{"year":1997,"recyclingRate":5,"totalTonnes":1477,"flags":"e"},{"year":1998,"recyclingRate":4.7,"totalTonnes":1396},{"year":1999,"recyclingRate":4.8,"totalTonnes":1408},{"year":2000,"recyclingRate":5.2,"totalTonnes":1369},{"year":2001,"recyclingRate":5.4,"totalTonnes":1286},{"year":2002,"recyclingRate":4.8,"totalTonnes":1449,"flags":"b"},{"year":2003,"recyclingRate":5.6,"totalTonnes":1511},{"year":2004,"recyclingRate":6.1,"totalTonnes":1400},{"year":2005,"recyclingRate":2,"totalTonnes":1468,"flags":"b"},{"year":2006,"recyclingRate":4,"totalTonnes":1524},{"year":2007,"recyclingRate":6.6,"totalTonnes":1579},{"year":2008,"recyclingRate":7.4,"totalTonnes":1686},{"year":2009,"recyclingRate":8.3,"totalTonnes":1654},{"year":2010,"recyclingRate":9.1,"totalTonnes":1719},{"year":2011,"recyclingRate":10.9,"totalTonnes":1679},{"year":2012,"recyclingRate":13.4,"totalTonnes":1657},{"year":2013,"recyclingRate":10.8,"totalTonnes":1645},{"year":2014,"recyclingRate":10.4,"totalTonnes":1733},{"year":2015,"recyclingRate":14.9,"totalTonnes":1784},{"year":2016,"recyclingRate":23,"totalTonnes":1890},{"year":2017,"recyclingRate":29.8,"totalTonnes":2058},{"year":2018,"recyclingRate":36.3,"totalTonnes":2254},{"year":2019,"recyclingRate":38.5,"totalTonnes":2299},{"year":2020,"recyclingRate":45.3,"totalTonnes":2612},{"year":2021,"recyclingRate":48.9,"totalTonnes":2705},{"year":2022,"recyclingRate":49.5,"totalTonnes":2597},{"year":2023,"recyclingRate":50.3,"totalTonnes":2561},{"year":2024,"recyclingRate":50.7,"totalTonnes":2649}],
    materialYear: 2024,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "recyclingRate/totalTonnes: env_wasmun 2024. Material rates: env_waspacr 2024.",
  },
  {
    country: "Norway",
    code: "NO",
    lat: 60.47,
    lng: 8.47,
    recyclingRate: 46.9,
    totalTonnes: 4017,
    plasticRate: 39.5,
    paperRate: 74.3,
    glassRate: 88.1,
    year: 2024,
    municipalHistory: [{"year":1995,"recyclingRate":13.7,"totalTonnes":2722},{"year":1996,"recyclingRate":19.9,"totalTonnes":2761},{"year":1997,"recyclingRate":24.7,"totalTonnes":2721},{"year":1998,"recyclingRate":22.4,"totalTonnes":2858},{"year":1999,"recyclingRate":29.5,"totalTonnes":2650},{"year":2000,"recyclingRate":30.6,"totalTonnes":2755},{"year":2001,"recyclingRate":44.4,"totalTonnes":1629,"flags":"b"},{"year":2002,"recyclingRate":45.3,"totalTonnes":1780},{"year":2003,"recyclingRate":45.8,"totalTonnes":1836},{"year":2004,"recyclingRate":36.5,"totalTonnes":1903},{"year":2005,"recyclingRate":39.3,"totalTonnes":1968},{"year":2006,"recyclingRate":40.3,"totalTonnes":2140},{"year":2007,"recyclingRate":42.6,"totalTonnes":2312},{"year":2008,"recyclingRate":43.6,"totalTonnes":2324},{"year":2009,"recyclingRate":43,"totalTonnes":2269},{"year":2010,"recyclingRate":42.1,"totalTonnes":2295},{"year":2011,"recyclingRate":39.9,"totalTonnes":2403},{"year":2012,"recyclingRate":39.8,"totalTonnes":2392},{"year":2013,"recyclingRate":39.2,"totalTonnes":2518},{"year":2014,"recyclingRate":42.2,"totalTonnes":2175,"flags":"b"},{"year":2015,"recyclingRate":42.8,"totalTonnes":2187},{"year":2016,"recyclingRate":38.2,"totalTonnes":3946,"flags":"b"},{"year":2017,"recyclingRate":38.8,"totalTonnes":3949},{"year":2018,"recyclingRate":40.7,"totalTonnes":3927},{"year":2019,"recyclingRate":40.9,"totalTonnes":4151},{"year":2020,"recyclingRate":45,"totalTonnes":3905,"flags":"b"},{"year":2021,"recyclingRate":38.2,"totalTonnes":4320},{"year":2022,"recyclingRate":41.2,"totalTonnes":4189},{"year":2023,"recyclingRate":41.7,"totalTonnes":3997},{"year":2024,"recyclingRate":46.9,"totalTonnes":4017}],
    materialYear: 2024,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "recyclingRate/totalTonnes: env_wasmun 2024. Material rates: env_waspacr 2024.",
  },
  {
    country: "Ireland",
    code: "IE",
    lat: 53.41,
    lng: -8.24,
    recyclingRate: 43.1,
    totalTonnes: 3109,
    plasticRate: 30.5,
    paperRate: 75.6,
    glassRate: 85.1,
    year: 2024,
    municipalHistory: [{"year":1998,"recyclingRate":8.1,"totalTonnes":2057},{"year":2000,"recyclingRate":11.9,"totalTonnes":2279},{"year":2001,"recyclingRate":11.3,"totalTonnes":2704},{"year":2002,"recyclingRate":18.3,"totalTonnes":2720},{"year":2003,"recyclingRate":23.6,"totalTonnes":2918,"flags":"b"},{"year":2004,"recyclingRate":29.5,"totalTonnes":3001},{"year":2005,"recyclingRate":31.1,"totalTonnes":3041},{"year":2006,"recyclingRate":33.1,"totalTonnes":3385},{"year":2007,"recyclingRate":34.1,"totalTonnes":3398},{"year":2008,"recyclingRate":33.6,"totalTonnes":3224},{"year":2009,"recyclingRate":33.5,"totalTonnes":2953},{"year":2010,"recyclingRate":35.7,"totalTonnes":2846},{"year":2011,"recyclingRate":36.1,"totalTonnes":2823},{"year":2012,"recyclingRate":36.6,"totalTonnes":2693},{"year":2014,"recyclingRate":39.8,"totalTonnes":2619,"flags":"b"},{"year":2016,"recyclingRate":40.7,"totalTonnes":2763},{"year":2017,"recyclingRate":40.4,"totalTonnes":2768},{"year":2018,"recyclingRate":37.7,"totalTonnes":2912},{"year":2019,"recyclingRate":37.4,"totalTonnes":3086,"flags":"b"},{"year":2020,"recyclingRate":40.8,"totalTonnes":3210,"flags":"b"},{"year":2021,"recyclingRate":41.3,"totalTonnes":3164},{"year":2022,"recyclingRate":41.5,"totalTonnes":3191},{"year":2023,"recyclingRate":41.9,"totalTonnes":3135},{"year":2024,"recyclingRate":43.1,"totalTonnes":3109}],
    materialYear: 2024,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "recyclingRate/totalTonnes: env_wasmun 2024. Material rates: env_waspacr 2024.",
  },
  {
    country: "Croatia",
    code: "HR",
    lat: 45.1,
    lng: 15.2,
    recyclingRate: 36.7,
    totalTonnes: 1879,
    plasticRate: 29.9,
    paperRate: 75.6,
    glassRate: 63.4,
    year: 2024,
    municipalHistory: [{"year":2007,"recyclingRate":3.2,"totalTonnes":1719},{"year":2008,"recyclingRate":2.7,"totalTonnes":1788},{"year":2009,"recyclingRate":2.4,"totalTonnes":1743},{"year":2010,"recyclingRate":4.1,"totalTonnes":1630},{"year":2011,"recyclingRate":8.3,"totalTonnes":1645},{"year":2012,"recyclingRate":14.7,"totalTonnes":1670},{"year":2013,"recyclingRate":14.9,"totalTonnes":1721},{"year":2014,"recyclingRate":16.4,"totalTonnes":1637},{"year":2015,"recyclingRate":18,"totalTonnes":1654},{"year":2016,"recyclingRate":21,"totalTonnes":1680},{"year":2017,"recyclingRate":23.6,"totalTonnes":1716},{"year":2018,"recyclingRate":25.3,"totalTonnes":1768},{"year":2019,"recyclingRate":30.2,"totalTonnes":1812},{"year":2020,"recyclingRate":29.5,"totalTonnes":1693},{"year":2021,"recyclingRate":31.4,"totalTonnes":1767},{"year":2022,"recyclingRate":34.2,"totalTonnes":1844},{"year":2023,"recyclingRate":36,"totalTonnes":1833},{"year":2024,"recyclingRate":36.7,"totalTonnes":1879}],
    materialYear: 2024,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "recyclingRate/totalTonnes: env_wasmun 2024. Material rates: env_waspacr 2024.",
  },
  {
    country: "Lithuania",
    code: "LT",
    lat: 55.17,
    lng: 23.88,
    recyclingRate: 52.5,
    totalTonnes: 1333,
    plasticRate: 41.3,
    paperRate: 88,
    glassRate: 78.3,
    year: 2024,
    municipalHistory: [{"year":1995,"recyclingRate":0,"totalTonnes":1546},{"year":1996,"recyclingRate":0,"totalTonnes":1445},{"year":1997,"recyclingRate":0,"totalTonnes":1510},{"year":1998,"recyclingRate":0,"totalTonnes":1578},{"year":1999,"recyclingRate":0,"totalTonnes":1236,"flags":"b"},{"year":2000,"recyclingRate":0,"totalTonnes":1276},{"year":2001,"recyclingRate":0,"totalTonnes":1313},{"year":2002,"recyclingRate":0,"totalTonnes":1395},{"year":2003,"recyclingRate":0,"totalTonnes":1328},{"year":2004,"recyclingRate":1.9,"totalTonnes":1260,"flags":"i"},{"year":2005,"recyclingRate":1.9,"totalTonnes":1287,"flags":"i"},{"year":2006,"recyclingRate":1.9,"totalTonnes":1326,"flags":"i"},{"year":2007,"recyclingRate":7.5,"totalTonnes":1354},{"year":2008,"recyclingRate":8.4,"totalTonnes":1369,"flags":"b"},{"year":2009,"recyclingRate":8.5,"totalTonnes":1206},{"year":2010,"recyclingRate":4.9,"totalTonnes":1253},{"year":2011,"recyclingRate":20,"totalTonnes":1339},{"year":2012,"recyclingRate":23.5,"totalTonnes":1330},{"year":2013,"recyclingRate":27.8,"totalTonnes":1280},{"year":2014,"recyclingRate":30.5,"totalTonnes":1270},{"year":2015,"recyclingRate":33.2,"totalTonnes":1300},{"year":2016,"recyclingRate":48,"totalTonnes":1272,"flags":"b"},{"year":2017,"recyclingRate":48.1,"totalTonnes":1286},{"year":2018,"recyclingRate":52.6,"totalTonnes":1301},{"year":2019,"recyclingRate":49.7,"totalTonnes":1319},{"year":2020,"recyclingRate":45.3,"totalTonnes":1350},{"year":2021,"recyclingRate":44.3,"totalTonnes":1345},{"year":2022,"recyclingRate":48.4,"totalTonnes":1317},{"year":2023,"recyclingRate":49.3,"totalTonnes":1282},{"year":2024,"recyclingRate":52.5,"totalTonnes":1333}],
    materialYear: 2024,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "recyclingRate/totalTonnes: env_wasmun 2024. Material rates: env_waspacr 2024.",
  },
  {
    country: "Slovenia",
    code: "SI",
    lat: 46.15,
    lng: 14.99,
    recyclingRate: 62.4,
    totalTonnes: 1118,
    plasticRate: 46.2,
    paperRate: 88.9,
    glassRate: 96.9,
    year: 2024,
    municipalHistory: [{"year":1995,"recyclingRate":2,"totalTonnes":1186},{"year":1996,"recyclingRate":5.3,"totalTonnes":1175,"flags":"ei"},{"year":1997,"recyclingRate":6,"totalTonnes":1170,"flags":"ei"},{"year":1998,"recyclingRate":9.5,"totalTonnes":1159},{"year":1999,"recyclingRate":6.3,"totalTonnes":1090,"flags":"ei"},{"year":2000,"recyclingRate":6,"totalTonnes":1020,"flags":"ei"},{"year":2001,"recyclingRate":2.7,"totalTonnes":953},{"year":2002,"recyclingRate":9,"totalTonnes":812,"flags":"b"},{"year":2003,"recyclingRate":12.6,"totalTonnes":834},{"year":2004,"recyclingRate":20.4,"totalTonnes":969},{"year":2005,"recyclingRate":18.6,"totalTonnes":989},{"year":2006,"recyclingRate":15.4,"totalTonnes":1036},{"year":2007,"recyclingRate":21.9,"totalTonnes":1060},{"year":2008,"recyclingRate":18.9,"totalTonnes":1095},{"year":2009,"recyclingRate":19.6,"totalTonnes":1069},{"year":2010,"recyclingRate":22.4,"totalTonnes":1004},{"year":2011,"recyclingRate":35.7,"totalTonnes":852},{"year":2012,"recyclingRate":42.1,"totalTonnes":744},{"year":2013,"recyclingRate":34.8,"totalTonnes":853,"flags":"b"},{"year":2014,"recyclingRate":36,"totalTonnes":892},{"year":2015,"recyclingRate":54.1,"totalTonnes":926,"flags":"be"},{"year":2016,"recyclingRate":55.5,"totalTonnes":943,"flags":"e"},{"year":2017,"recyclingRate":57.8,"totalTonnes":974,"flags":"e"},{"year":2018,"recyclingRate":58.9,"totalTonnes":1009},{"year":2019,"recyclingRate":59.2,"totalTonnes":1052},{"year":2020,"recyclingRate":59.3,"totalTonnes":1024},{"year":2021,"recyclingRate":60.8,"totalTonnes":1077},{"year":2022,"recyclingRate":62.6,"totalTonnes":1029},{"year":2023,"recyclingRate":59.8,"totalTonnes":1097},{"year":2024,"recyclingRate":62.4,"totalTonnes":1118}],
    materialYear: 2024,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "recyclingRate/totalTonnes: env_wasmun 2024. Material rates: env_waspacr 2024.",
  },
  {
    country: "Latvia",
    code: "LV",
    lat: 56.88,
    lng: 24.6,
    recyclingRate: 52.7,
    totalTonnes: 863,
    plasticRate: 71,
    paperRate: 80.4,
    glassRate: 71.3,
    year: 2024,
    municipalHistory: [{"year":1995,"recyclingRate":0,"totalTonnes":657,"flags":"e"},{"year":1996,"recyclingRate":0,"totalTonnes":650,"flags":"e"},{"year":1997,"recyclingRate":0,"totalTonnes":621,"flags":"e"},{"year":1998,"recyclingRate":0,"totalTonnes":597,"flags":"e"},{"year":1999,"recyclingRate":0,"totalTonnes":613,"flags":"e"},{"year":2000,"recyclingRate":0,"totalTonnes":642,"flags":"e"},{"year":2001,"recyclingRate":0.4,"totalTonnes":713,"flags":"e"},{"year":2002,"recyclingRate":0.4,"totalTonnes":793,"flags":"b"},{"year":2003,"recyclingRate":2.3,"totalTonnes":695},{"year":2004,"recyclingRate":4.4,"totalTonnes":720},{"year":2005,"recyclingRate":3.9,"totalTonnes":716},{"year":2006,"recyclingRate":4.5,"totalTonnes":760},{"year":2007,"recyclingRate":5,"totalTonnes":861},{"year":2008,"recyclingRate":6.4,"totalTonnes":752},{"year":2009,"recyclingRate":7.7,"totalTonnes":753},{"year":2010,"recyclingRate":9.4,"totalTonnes":680},{"year":2011,"recyclingRate":9.7,"totalTonnes":721},{"year":2012,"recyclingRate":14.6,"totalTonnes":658},{"year":2013,"recyclingRate":25.9,"totalTonnes":704},{"year":2014,"recyclingRate":27,"totalTonnes":726},{"year":2015,"recyclingRate":28.7,"totalTonnes":798},{"year":2016,"recyclingRate":25.2,"totalTonnes":802},{"year":2017,"recyclingRate":24.8,"totalTonnes":798},{"year":2018,"recyclingRate":25.2,"totalTonnes":785},{"year":2019,"recyclingRate":41,"totalTonnes":840},{"year":2020,"recyclingRate":39.7,"totalTonnes":909},{"year":2021,"recyclingRate":44.1,"totalTonnes":869},{"year":2022,"recyclingRate":50.8,"totalTonnes":872},{"year":2023,"recyclingRate":50.6,"totalTonnes":824},{"year":2024,"recyclingRate":52.7,"totalTonnes":863}],
    materialYear: 2024,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "recyclingRate/totalTonnes: env_wasmun 2024. Material rates: env_waspacr 2024.",
  },
  {
    country: "Estonia",
    code: "EE",
    lat: 58.6,
    lng: 25.01,
    recyclingRate: 36.4,
    totalTonnes: 514,
    plasticRate: 40.1,
    paperRate: 88.8,
    glassRate: 62.9,
    year: 2024,
    municipalHistory: [{"year":1995,"recyclingRate":0.6,"totalTonnes":533},{"year":1996,"recyclingRate":0.2,"totalTonnes":565},{"year":1997,"recyclingRate":0.2,"totalTonnes":593},{"year":1998,"recyclingRate":0.2,"totalTonnes":557},{"year":1999,"recyclingRate":0,"totalTonnes":569},{"year":2000,"recyclingRate":2.2,"totalTonnes":633,"flags":"b"},{"year":2001,"recyclingRate":5.1,"totalTonnes":509,"flags":"b"},{"year":2002,"recyclingRate":2.7,"totalTonnes":553},{"year":2003,"recyclingRate":15,"totalTonnes":567},{"year":2004,"recyclingRate":24.8,"totalTonnes":606},{"year":2005,"recyclingRate":22.7,"totalTonnes":587},{"year":2006,"recyclingRate":17.4,"totalTonnes":536},{"year":2007,"recyclingRate":23.1,"totalTonnes":602},{"year":2008,"recyclingRate":20.2,"totalTonnes":524,"flags":"b"},{"year":2009,"recyclingRate":21,"totalTonnes":452},{"year":2010,"recyclingRate":18,"totalTonnes":406,"flags":"b"},{"year":2011,"recyclingRate":23.3,"totalTonnes":399},{"year":2012,"recyclingRate":19.1,"totalTonnes":371},{"year":2013,"recyclingRate":17.6,"totalTonnes":386},{"year":2014,"recyclingRate":31.1,"totalTonnes":470,"flags":"b"},{"year":2015,"recyclingRate":28.3,"totalTonnes":473},{"year":2016,"recyclingRate":27.9,"totalTonnes":494},{"year":2017,"recyclingRate":28.2,"totalTonnes":514},{"year":2018,"recyclingRate":28,"totalTonnes":535},{"year":2019,"recyclingRate":30.8,"totalTonnes":490},{"year":2020,"recyclingRate":28.9,"totalTonnes":509},{"year":2021,"recyclingRate":30.3,"totalTonnes":525},{"year":2022,"recyclingRate":33.4,"totalTonnes":503},{"year":2023,"recyclingRate":37.9,"totalTonnes":512},{"year":2024,"recyclingRate":36.4,"totalTonnes":514}],
    materialYear: 2024,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "recyclingRate/totalTonnes: env_wasmun 2024. Material rates: env_waspacr 2024.",
  },
  {
    country: "Cyprus",
    code: "CY",
    lat: 35.13,
    lng: 33.43,
    recyclingRate: 15.8,
    totalTonnes: 669,
    plasticRate: 27.8,
    paperRate: 94.3,
    glassRate: 18.7,
    year: 2024,
    municipalHistory: [{"year":1995,"recyclingRate":0,"totalTonnes":387},{"year":1996,"recyclingRate":2.8,"totalTonnes":400},{"year":1997,"recyclingRate":3.2,"totalTonnes":411},{"year":1998,"recyclingRate":2.9,"totalTonnes":418},{"year":1999,"recyclingRate":3.1,"totalTonnes":426},{"year":2000,"recyclingRate":3,"totalTonnes":436},{"year":2001,"recyclingRate":3.1,"totalTonnes":456},{"year":2002,"recyclingRate":3.2,"totalTonnes":465},{"year":2003,"recyclingRate":3.1,"totalTonnes":481},{"year":2004,"recyclingRate":3.2,"totalTonnes":498},{"year":2005,"recyclingRate":3.7,"totalTonnes":508},{"year":2006,"recyclingRate":4.4,"totalTonnes":522,"flags":"b"},{"year":2007,"recyclingRate":5.2,"totalTonnes":540},{"year":2008,"recyclingRate":7.5,"totalTonnes":573},{"year":2009,"recyclingRate":8.3,"totalTonnes":589},{"year":2010,"recyclingRate":11.2,"totalTonnes":590},{"year":2011,"recyclingRate":11.2,"totalTonnes":589},{"year":2012,"recyclingRate":12.8,"totalTonnes":588},{"year":2013,"recyclingRate":13.9,"totalTonnes":547},{"year":2014,"recyclingRate":14.8,"totalTonnes":527},{"year":2015,"recyclingRate":16.7,"totalTonnes":540},{"year":2016,"recyclingRate":16.3,"totalTonnes":553},{"year":2017,"recyclingRate":16.5,"totalTonnes":551},{"year":2018,"recyclingRate":16.8,"totalTonnes":576},{"year":2019,"recyclingRate":16.9,"totalTonnes":586},{"year":2020,"recyclingRate":17,"totalTonnes":558},{"year":2021,"recyclingRate":14,"totalTonnes":585},{"year":2022,"recyclingRate":14.8,"totalTonnes":615},{"year":2023,"recyclingRate":15.8,"totalTonnes":633},{"year":2024,"recyclingRate":15.8,"totalTonnes":669,"flags":"p"}],
    materialYear: 2024,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "recyclingRate/totalTonnes: env_wasmun 2024. Material rates: env_waspacr 2024.",
  },
  {
    country: "Luxembourg",
    code: "LU",
    lat: 49.82,
    lng: 6.13,
    recyclingRate: 56.5,
    totalTonnes: 494,
    plasticRate: 46.5,
    paperRate: 79.5,
    glassRate: 90.1,
    year: 2024,
    municipalHistory: [{"year":1995,"recyclingRate":20,"totalTonnes":240},{"year":1996,"recyclingRate":20.2,"totalTonnes":242},{"year":1997,"recyclingRate":26.9,"totalTonnes":253},{"year":1998,"recyclingRate":30.8,"totalTonnes":266},{"year":1999,"recyclingRate":30.6,"totalTonnes":278},{"year":2000,"recyclingRate":35.8,"totalTonnes":285},{"year":2001,"recyclingRate":37.5,"totalTonnes":285},{"year":2002,"recyclingRate":38.5,"totalTonnes":291},{"year":2003,"recyclingRate":42.2,"totalTonnes":306},{"year":2004,"recyclingRate":41.5,"totalTonnes":311},{"year":2005,"recyclingRate":43.5,"totalTonnes":313},{"year":2006,"recyclingRate":43.7,"totalTonnes":323},{"year":2007,"recyclingRate":45,"totalTonnes":333},{"year":2008,"recyclingRate":45.7,"totalTonnes":341},{"year":2009,"recyclingRate":46.4,"totalTonnes":338},{"year":2010,"recyclingRate":46.5,"totalTonnes":344},{"year":2011,"recyclingRate":46.4,"totalTonnes":345},{"year":2012,"recyclingRate":47.4,"totalTonnes":346},{"year":2013,"recyclingRate":46.3,"totalTonnes":335},{"year":2014,"recyclingRate":47.7,"totalTonnes":348},{"year":2015,"recyclingRate":47.4,"totalTonnes":346},{"year":2016,"recyclingRate":49.2,"totalTonnes":474,"flags":"b"},{"year":2017,"recyclingRate":48.9,"totalTonnes":476},{"year":2018,"recyclingRate":49,"totalTonnes":488},{"year":2019,"recyclingRate":48.9,"totalTonnes":491,"flags":"e"},{"year":2020,"recyclingRate":52.8,"totalTonnes":498},{"year":2021,"recyclingRate":55.3,"totalTonnes":508},{"year":2022,"recyclingRate":55.6,"totalTonnes":471},{"year":2023,"recyclingRate":56.5,"totalTonnes":478},{"year":2024,"recyclingRate":56.5,"totalTonnes":494}],
    materialYear: 2024,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "recyclingRate/totalTonnes: env_wasmun 2024. Material rates: env_waspacr 2024.",
  },
  {
    country: "Malta",
    code: "MT",
    lat: 35.94,
    lng: 14.38,
    recyclingRate: 16.9,
    totalTonnes: 354,
    plasticRate: 35.1,
    paperRate: 57.4,
    glassRate: 34.5,
    year: 2024,
    municipalHistory: [{"year":1995,"recyclingRate":13.7,"totalTonnes":146,"flags":"e"},{"year":1996,"recyclingRate":12.2,"totalTonnes":156,"flags":"e"},{"year":1997,"recyclingRate":10.8,"totalTonnes":167,"flags":"e"},{"year":1998,"recyclingRate":10.2,"totalTonnes":177,"flags":"e"},{"year":1999,"recyclingRate":7.7,"totalTonnes":181},{"year":2000,"recyclingRate":9.6,"totalTonnes":208},{"year":2001,"recyclingRate":9,"totalTonnes":212},{"year":2002,"recyclingRate":4.7,"totalTonnes":214},{"year":2003,"recyclingRate":6.5,"totalTonnes":231},{"year":2004,"recyclingRate":6.3,"totalTonnes":254},{"year":2005,"recyclingRate":9.1,"totalTonnes":253},{"year":2006,"recyclingRate":13.7,"totalTonnes":270},{"year":2007,"recyclingRate":4.7,"totalTonnes":275},{"year":2008,"recyclingRate":5,"totalTonnes":282},{"year":2009,"recyclingRate":6.9,"totalTonnes":277},{"year":2010,"recyclingRate":8.9,"totalTonnes":258},{"year":2011,"recyclingRate":15.4,"totalTonnes":259},{"year":2012,"recyclingRate":14.8,"totalTonnes":257},{"year":2013,"recyclingRate":12.5,"totalTonnes":257},{"year":2014,"recyclingRate":11.7,"totalTonnes":273},{"year":2015,"recyclingRate":10.9,"totalTonnes":285},{"year":2016,"recyclingRate":12.7,"totalTonnes":292},{"year":2017,"recyclingRate":11.5,"totalTonnes":312},{"year":2018,"recyclingRate":10.4,"totalTonnes":326},{"year":2019,"recyclingRate":9.1,"totalTonnes":351},{"year":2020,"recyclingRate":10.9,"totalTonnes":331},{"year":2021,"recyclingRate":13.6,"totalTonnes":317},{"year":2022,"recyclingRate":12.5,"totalTonnes":328},{"year":2023,"recyclingRate":17.4,"totalTonnes":333},{"year":2024,"recyclingRate":16.9,"totalTonnes":354}],
    materialYear: 2024,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "recyclingRate/totalTonnes: env_wasmun 2024. Material rates: env_waspacr 2024.",
  },
  {
    country: "Iceland",
    code: "IS",
    lat: 64.96,
    lng: -19.02,
    recyclingRate: 44.7,
    totalTonnes: 217,
    plasticRate: 40.5,
    paperRate: 100,
    glassRate: 62.6,
    year: 2024,
    municipalHistory: [{"year":1995,"recyclingRate":7.9,"totalTonnes":114},{"year":1996,"recyclingRate":9.4,"totalTonnes":117},{"year":1997,"recyclingRate":8.3,"totalTonnes":120},{"year":1998,"recyclingRate":10.6,"totalTonnes":123},{"year":1999,"recyclingRate":12.7,"totalTonnes":126},{"year":2000,"recyclingRate":15.4,"totalTonnes":130},{"year":2001,"recyclingRate":15.8,"totalTonnes":133},{"year":2002,"recyclingRate":16.1,"totalTonnes":137},{"year":2003,"recyclingRate":16.4,"totalTonnes":140},{"year":2008,"recyclingRate":19.2,"totalTonnes":208},{"year":2009,"recyclingRate":20.5,"totalTonnes":132},{"year":2010,"recyclingRate":20.8,"totalTonnes":154},{"year":2011,"recyclingRate":25.3,"totalTonnes":158},{"year":2012,"recyclingRate":28,"totalTonnes":164},{"year":2013,"recyclingRate":29.9,"totalTonnes":167},{"year":2014,"recyclingRate":29.7,"totalTonnes":175},{"year":2015,"recyclingRate":28.2,"totalTonnes":195},{"year":2016,"recyclingRate":33.2,"totalTonnes":220},{"year":2017,"recyclingRate":25.8,"totalTonnes":225},{"year":2018,"recyclingRate":27.5,"totalTonnes":247},{"year":2020,"recyclingRate":26.2,"totalTonnes":225},{"year":2021,"recyclingRate":26.4,"totalTonnes":246},{"year":2022,"recyclingRate":23.3,"totalTonnes":227},{"year":2023,"recyclingRate":31.7,"totalTonnes":224},{"year":2024,"recyclingRate":44.7,"totalTonnes":217}],
    materialYear: 2024,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "recyclingRate/totalTonnes: env_wasmun 2024. Material rates: env_waspacr 2024.",
  },
  {
    country: "Romania",
    code: "RO",
    lat: 45.94,
    lng: 24.97,
    recyclingRate: 12.4,
    totalTonnes: 5822,
    plasticRate: 32,
    paperRate: 68.8,
    glassRate: 36.9,
    year: 2023,
    municipalHistory: [{"year":1995,"recyclingRate":0,"totalTonnes":7758},{"year":1996,"recyclingRate":0,"totalTonnes":7375},{"year":1997,"recyclingRate":0,"totalTonnes":7347},{"year":1998,"recyclingRate":0,"totalTonnes":6246},{"year":1999,"recyclingRate":0,"totalTonnes":7066},{"year":2000,"recyclingRate":0,"totalTonnes":7961,"flags":"e"},{"year":2001,"recyclingRate":1.6,"totalTonnes":7539,"flags":"e"},{"year":2002,"recyclingRate":2,"totalTonnes":8365,"flags":"e"},{"year":2003,"recyclingRate":0.2,"totalTonnes":7611,"flags":"be"},{"year":2004,"recyclingRate":1.1,"totalTonnes":7483,"flags":"e"},{"year":2005,"recyclingRate":1.8,"totalTonnes":8173,"flags":"e"},{"year":2006,"recyclingRate":0.5,"totalTonnes":8392,"flags":"e"},{"year":2007,"recyclingRate":0.5,"totalTonnes":8161,"flags":"e"},{"year":2008,"recyclingRate":0.9,"totalTonnes":8439,"flags":"e"},{"year":2009,"recyclingRate":1.1,"totalTonnes":7768,"flags":"e"},{"year":2010,"recyclingRate":12.8,"totalTonnes":6343,"flags":"b"},{"year":2011,"recyclingRate":11.7,"totalTonnes":5216},{"year":2012,"recyclingRate":14.8,"totalTonnes":5044},{"year":2013,"recyclingRate":13.2,"totalTonnes":5071},{"year":2014,"recyclingRate":13.1,"totalTonnes":4956},{"year":2015,"recyclingRate":13.3,"totalTonnes":4904},{"year":2016,"recyclingRate":13.4,"totalTonnes":5143},{"year":2017,"recyclingRate":14,"totalTonnes":5333},{"year":2018,"recyclingRate":11.1,"totalTonnes":5296},{"year":2019,"recyclingRate":11.5,"totalTonnes":5430},{"year":2020,"recyclingRate":12.2,"totalTonnes":5619},{"year":2021,"recyclingRate":12.3,"totalTonnes":5777},{"year":2022,"recyclingRate":12.3,"totalTonnes":5767},{"year":2023,"recyclingRate":12.4,"totalTonnes":5822}],
    materialYear: 2023,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "High landfill dependency; lowest recycling rate in the dataset.",
  },
  {
    country: "Switzerland",
    code: "CH",
    lat: 46.82,
    lng: 8.23,
    recyclingRate: 52.0,
    totalTonnes: 6027,
    plasticRate: null,
    paperRate: null,
    glassRate: null,
    year: 2023,
    materialYear: null,
    municipalSourceUrl: BAFU_WASTE_2023,
    packagingSourceUrl: null,
    sourceNote:
      "Packaging rates: no data reported. Data from Federal Office for the Environment (BAFU/FOEN); not in Eurostat.",
  },
  {
    country: "Liechtenstein",
    code: "LI",
    lat: 47.14,
    lng: 9.55,
    recyclingRate: null,
    totalTonnes: null,
    plasticRate: 37.9,
    paperRate: 85.2,
    glassRate: 75.4,
    year: 2023,
    materialYear: 2024,
    municipalSourceUrl: null,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "No municipal data in env_wasmun. Material rates: env_waspacr 2024.",
  },
];

// One set of bands for the globe, the sidebar and the legend. These match the
// colours published in the README.
export const tiers = [
  { min: 50, color: "#00ff88", label: "50% and up" },
  { min: 35, color: "#88ff00", label: "35% to under 50%" },
  { min: 20, color: "#ffee00", label: "20% to under 35%" },
  { min: 10, color: "#ff8800", label: "10% to under 20%" },
  { min: 0, color: "#ff3300", label: "Under 10%" },
];

export const noDataColor = "#94a3b8";

export function getColor(rate: number | null): string {
  if (rate === null) return noDataColor;
  return tiers.find((tier) => rate >= tier.min)?.color ?? noDataColor;
}

export function formatRate(rate: number | null): string {
  return rate === null ? "No data" : rate + "%";
}

// The year most countries report. Rates from other years are not ranked, for the
// same reason that compareRates gives no difference between two years.
export const rankingYear: number = (() => {
  const count = new Map<number, number>();
  for (const c of recyclingData)
    if (c.recyclingRate !== null)
      count.set(c.year, (count.get(c.year) ?? 0) + 1);
  return [...count].sort((a, b) => b[1] - a[1] || b[0] - a[0])[0][0];
})();

// Countries with a municipal rate for the ranking year, highest first. An
// unknown rate is not zero, so it has no place in a ranking.
export const ranked = recyclingData
  .filter(
    (c): c is CountryRecycling & { recyclingRate: number } =>
      c.recyclingRate !== null && c.year === rankingYear,
  )
  .sort((a, b) => b.recyclingRate - a.recyclingRate);

// Countries with the same rate share a rank, and the next rank is skipped
// (1, 2, 2, 4). A missing rate, or a rate from another year, has no rank.
export function rankOf(country: CountryRecycling): number | null {
  if (country.recyclingRate === null || country.year !== rankingYear)
    return null;
  const better = ranked.filter(
    (c) => c.recyclingRate > country.recyclingRate!,
  ).length;
  return better + 1;
}

// True when another ranked country has the same rate, so the shared rank
// carries a note.
export function isTied(country: CountryRecycling): boolean {
  if (rankOf(country) === null) return false;
  return (
    ranked.filter((c) => c.recyclingRate === country.recyclingRate).length > 1
  );
}

// Bar width in percent, capped at 100 so a value above 100% (for example
// Iceland paper at 120.3%) stays inside its track. The printed value is not
// changed.
export function barWidth(rate: number | null): number {
  if (rate === null) return 0;
  return Math.min(Math.max(rate, 0), 100);
}

// Eurostat status flags that change how a municipal figure should be read.
const FLAG_LABELS: Record<string, string> = {
  b: "break in time series",
  e: "estimated",
  i: "imputed by Eurostat",
  p: "provisional",
};

// Describe Eurostat status flags in words. Empty when there is no flag. An
// unknown letter is shown as it is, so a new flag is never hidden.
export function flagText(flags: string | undefined): string {
  return [...(flags ?? "")]
    .map((f) => FLAG_LABELS[f] ?? `Eurostat flag "${f}"`)
    .join(", ");
}

// Years whose figures are not directly comparable with the years before them.
// The first year has nothing before it, so a break there does not count.
export function breakYears(history: MunicipalYear[]): number[] {
  return history
    .slice(1)
    .filter((entry) => entry.flags?.includes("b"))
    .map((entry) => entry.year);
}

// Runs of years that can be joined by a line: a new run starts at a break in
// time series and after a missing year.
export function historySegments(history: MunicipalYear[]): MunicipalYear[][] {
  const breaks = new Set(breakYears(history));
  const segments: MunicipalYear[][] = [];
  history.forEach((entry, i) => {
    const joined =
      i > 0 &&
      history[i - 1].year === entry.year - 1 &&
      !breaks.has(entry.year);
    if (joined) segments[segments.length - 1].push(entry);
    else segments.push([entry]);
  });
  return segments;
}

export function countryByCode(code: string): CountryRecycling | null {
  return recyclingData.find((c) => c.code === code) ?? null;
}

// Read the ?compare=PT,ES URL parameter. Return null when the value is not
// two different known country codes.
export function parseCompareParam(value: string | null): [string, string] | null {
  if (!value) return null;
  const parts = value.toUpperCase().split(",").map((p) => p.trim());
  if (parts.length !== 2 || parts[0] === parts[1]) return null;
  if (!parts.every((code) => countryByCode(code) !== null)) return null;
  return [parts[0], parts[1]];
}

export function formatCompareParam(
  a: CountryRecycling,
  b: CountryRecycling,
): string {
  return `${a.code},${b.code}`;
}

export interface RateComparison {
  // Absolute difference in percentage points, rounded once to one decimal.
  // Null when the two rates cannot be compared.
  difference: number | null;
  reason: "same-year" | "different-year" | "missing-rate";
}

export function compareRates(
  a: CountryRecycling,
  b: CountryRecycling,
): RateComparison {
  if (a.recyclingRate === null || b.recyclingRate === null) {
    return { difference: null, reason: "missing-rate" };
  }
  if (a.year !== b.year) {
    return { difference: null, reason: "different-year" };
  }
  const difference =
    Math.round(Math.abs(a.recyclingRate - b.recyclingRate) * 10) / 10;
  return { difference, reason: "same-year" };
}
