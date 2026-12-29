/* INTENSE — lyrics database (loaded by index.html).
   vocal -> {fetch:{artist,title}} : real lyrics fetched live (lyrics.ovh), then VERIFIED
            against the actually-playing source identity + iTunes metadata.
   instrumental -> {instrumental:true}
   owned/locked -> {lrc:[[sec,"line"],...]}  (highest priority)
   user override (in-app Verifier) beats everything. */
window.INTENSE_LYRICS = {
  version: 2,
  provider: "lyrics.ovh",
  tracks: {
    d1:{fetch:{artist:"The Weeknd",title:"Blinding Lights"}},
    d2:{fetch:{artist:"M83",title:"Midnight City"}},
    d3:{fetch:{artist:"Kavinsky",title:"Nightcall"}},
    d4:{instrumental:true},
    d5:{fetch:{artist:"Duke Dumont",title:"Ocean Drive"}},
    d6:{fetch:{artist:"RÜFÜS DU SOL",title:"Innerbloom"}},
    d7:{instrumental:true},
    d8:{fetch:{artist:"Childish Gambino",title:"Redbone"}},
    d9:{instrumental:true},
    d10:{fetch:{artist:"MGMT",title:"Electric Feel"}},
    s1:{fetch:{artist:"Cardi B",title:"Don't Chart"}},
    s2:{fetch:{artist:"Dua Lipa",title:"Go Easy"}},
    s3:{fetch:{artist:"JENNIE",title:"Power Trip"}},
    s4:{fetch:{artist:"Justice",title:"Flower In A Hurricane"}},
    s5:{fetch:{artist:"Tove Lo",title:"Blood In Your Eyes"}},
    s6:{fetch:{artist:"Travis Scott",title:"Burn This Shit Down"}},
    s7:{fetch:{artist:"Rauw Alejandro",title:"Macacoa 2000"}},
    s8:{fetch:{artist:"Yung Lean",title:"That's It"}},
    s9:{fetch:{artist:"Jasmine Sandlas",title:"Vailiyan De Sardar"}},
    s10:{fetch:{artist:"Aditya Rikhari",title:"Nazr-E-Karam"}},
    s11:{fetch:{artist:"Rito Riba",title:"Dilruba Dilnasheen"}},
    s12:{fetch:{artist:"Arijit Singh",title:"Mangal Rang"}},
    s13:{fetch:{artist:"Anuv Jain",title:"Arz Kiya Hai"}},
    s14:{fetch:{artist:"Suraj Tratak",title:"Swami Pardesh"}},
    s15:{fetch:{artist:"Udit Narayan",title:"Main Nikla Gaddi Leke"}},
    s16:{instrumental:true},
    n1:{instrumental:true},
    n2:{fetch:{artist:"Cartoon",title:"On & On"}},
    c1:{instrumental:true},c2:{instrumental:true},c3:{instrumental:true},c4:{instrumental:true},
    c5:{instrumental:true},c6:{instrumental:true},c7:{instrumental:true},c8:{instrumental:true},
    /* --- Spotify Global Top 50 (27 Dec 2026), official YouTube sources --- */
    g1:{fetch:{artist:"Lady Gaga",title:"Die With A Smile"}},
    g2:{fetch:{artist:"Billie Eilish",title:"BIRDS OF A FEATHER"}},
    g3:{fetch:{artist:"The Killers",title:"Mr. Brightside"}},
    g4:{fetch:{artist:"Radiohead",title:"Creep"}},
    g5:{fetch:{artist:"Arctic Monkeys",title:"Do I Wanna Know?"}},
    g6:{fetch:{artist:"The Neighbourhood",title:"Sweater Weather"}},
    g7:{fetch:{artist:"sombr",title:"back to friends"}},
    g8:{fetch:{artist:"Shawn Mendes",title:"Treat You Better"}},
    g9:{fetch:{artist:"Justin Bieber",title:"Beauty And A Beat"}},
    g10:{fetch:{artist:"Wham!",title:"Last Christmas"}}
  }
};
