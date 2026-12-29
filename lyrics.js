/* INTENSE — lyrics database (separate file, loaded by index.html)
   ------------------------------------------------------------------
   How accuracy is guaranteed:
   • vocal tracks  -> { fetch:{artist,title} }  : the player pulls the REAL,
                      published lyrics live from the lyrics.ovh provider and
                      time-aligns them to the track duration. Nothing is invented.
   • instrumentals -> { instrumental:true }     : correctly shows "[Instrumental]"
                      (NCS / CC-BY / ambient cuts have no words).
   • owned/locked  -> { lrc:[[seconds,"line"],...] } : paste exact timed lines here
                      to override everything (highest priority).
   Add your own entries below as you grow the library. */
window.INTENSE_LYRICS = {
  version: 1,
  provider: "lyrics.ovh",
  tracks: {
    /* --- Intense previews / licensed vocals --- */
    d1:  { fetch: { artist: "The Weeknd",        title: "Blinding Lights" } },
    d2:  { fetch: { artist: "M83",               title: "Midnight City" } },
    d3:  { fetch: { artist: "Kavinsky",          title: "Nightcall" } },
    d4:  { instrumental: true },
    d5:  { fetch: { artist: "Duke Dumont",       title: "Ocean Drive" } },
    d6:  { fetch: { artist: "RÜFÜS DU SOL",      title: "Innerbloom" } },
    d7:  { instrumental: true },
    d8:  { fetch: { artist: "Childish Gambino",  title: "Redbone" } },
    d9:  { instrumental: true },
    d10: { fetch: { artist: "MGMT",              title: "Electric Feel" } },

    /* --- GTA VI / screen cuts --- */
    s1:  { fetch: { artist: "Cardi B",           title: "Don't Chart" } },
    s2:  { fetch: { artist: "Dua Lipa",          title: "Go Easy" } },
    s3:  { fetch: { artist: "JENNIE",            title: "Power Trip" } },
    s4:  { fetch: { artist: "Justice",           title: "Flower In A Hurricane" } },
    s5:  { fetch: { artist: "Tove Lo",           title: "Blood In Your Eyes" } },
    s6:  { fetch: { artist: "Travis Scott",      title: "Burn This Shit Down" } },
    s7:  { fetch: { artist: "Rauw Alejandro",    title: "Macacoa 2000" } },
    s8:  { fetch: { artist: "Yung Lean",         title: "That's It" } },
    s9:  { fetch: { artist: "Jasmine Sandlas",   title: "Vailiyan De Sardar" } },
    s10: { fetch: { artist: "Aditya Rikhari",    title: "Nazr-E-Karam" } },
    s11: { fetch: { artist: "Rito Riba",         title: "Dilruba Dilnasheen" } },
    s12: { fetch: { artist: "Arijit Singh",      title: "Mangal Rang" } },
    s13: { fetch: { artist: "Anuv Jain",         title: "Arz Kiya Hai" } },
    s14: { fetch: { artist: "Suraj Tratak",      title: "Swami Pardesh" } },
    s15: { fetch: { artist: "Udit Narayan",      title: "Main Nikla Gaddi Leke" } },
    s16: { instrumental: true },

    /* --- NCS (official YouTube releases) --- */
    n1:  { instrumental: true },                                  /* My Heart */
    n2:  { fetch: { artist: "Cartoon",           title: "On & On" } },

    /* --- Kevin MacLeod / CC-BY (incompetech.com) — all instrumental --- */
    c1:  { instrumental: true },
    c2:  { instrumental: true },
    c3:  { instrumental: true },
    c4:  { instrumental: true },
    c5:  { instrumental: true },
    c6:  { instrumental: true },
    c7:  { instrumental: true },
    c8:  { instrumental: true }

    /* Example of an exact owned/locked lyric override (uncomment & edit):
    d1: { lrc: [[0,"line one"],[6.5,"line two"],[12,"line three"]], credit:"Licensed" },
    */
  }
};
