// data/products.ts
export type Product = {
    id: string;
    name: string;
    description: string;
    price: string;
    imageUrl: string;
    productUrl: string;
    tags: string[];
  };
  
  export const products: Product[] = [
    {
      id: "p1",
      name: "Mocassini con Suola Carrarmato in Cavallino Serengeti",
      description: "Con tomaia in cavallino nero e dettagli tecnici.",
      price: "€215",
      imageUrl: "https://manebi.com/cdn/shop/files/D63KT1541.jpg?v=1763123435",
      productUrl:
        "https://manebi.com/it/products/calf-hair-field-moccasins-serengeti-black-d63kt",
      tags: ["shoes", "black", "women"],
    },
    {
      id: "p2",
      name: "Stivaletti Stringati in Pelle Scamosciata Cortina",
      description:
        "Pensati per affrontare le giornate più fredde con stile e comodità.",
      price: "€185",
      imageUrl: "https://manebi.com/cdn/shop/files/R84KA1435.jpg?v=1759309694",
      productUrl:
        "https://manebi.com/it/products/suede-shearling-lace-up-boots-cortina-almond-r84k",
      tags: ["shoes", "almond", "women"],
    },
    {
      id: "p3",
      name: "Scarpe da Barca in Cavallino Serengeti",
      description: "Un’icona casual reinterpretata con grinta.",
      price: "€199",
      imageUrl: "https://manebi.com/cdn/shop/files/D62KK8054.jpg?v=1759310405",
      productUrl:
        "https://manebi.com/it/products/calf-hair-boat-shoes-serengeti-leopard-d62k",
      tags: ["shoes", "leopard", "women"],
    },
    {
      id: "p4",
      name: "Mocassini Classici in Pelle Scamosciata Hamptons",
      description: "Mocassini penny loafer in morbido suede color camel.",
      price: "€209",
      imageUrl: "https://manebi.com/cdn/shop/files/R84KL_4.jpg?v=1756724472",
      productUrl:
        "https://manebi.com/it/products/suede-penny-loafers-hamptons-almond-r84k",
      tags: ["shoes", "camel", "women"],
    },
    {
      id: "p5",
      name: "Mocassini Classici in Pelle Canyon",
      description: "Realizzati in pelle di vitello bordeaux semi-lucida.",
      price: "€199",
      imageUrl: "https://manebi.com/cdn/shop/files/D63KT1541.jpg?v=1763123435",
      productUrl:
        "https://manebi.com/it/products/leather-penny-loafers-canyon-burgundy-r92k",
      tags: ["shoes", "burgundy", "women"],
    },
    {
      id: "p6",
      name: "Mocassini con Suola Carrarmato in Nabuk Canyon",
      description:
        "Realizzati in nabuk marrone con suola carrarmato a contrasto.",
      price: "€185",
      imageUrl:
        "https://manebi.com/cdn/shop/files/R95KT_0258.jpg?v=1754996211&width=1760",
      productUrl:
        "https://manebi.com/it/products/nubuk-field-moccasins-canyon-moka-r95k",
      tags: ["shoes", "moka", "women"],
    },
    {
      id: "p7",
      name: "Friulane in Cavallino Serengeti",
      description: "Ispirate al modello tradizionale delle friulane.",
      price: "€145",
      imageUrl: "https://manebi.com/cdn/shop/files/M42GF_7378.jpg?v=1755006626",
      productUrl: "https://manebi.com/it/products/calf-hair-flat-friulana-serengeti-leopard-d62vf",
      tags: ["shoes", "leopard", "women"],
    },
    {
      id: "p8",
      name: "Scarpe da Barca in Nabuk Hamptons",
      description: "Pensate per chi ama uno stile autentico e casual.",
      price: "€160",
      imageUrl: "https://manebi.com/cdn/shop/files/R90KK_6996.jpg?v=1755006372",
      productUrl: "https://manebi.com/it/products/suede-boat-shoes-hamptons-sienna-r90kk",
      tags: ["shoes", "nabuk", "women"],
    },
    {
      id: "p9",
      name: "Mocassini in Pelle Scamosciata e Faux Fur Cortina",
      description: "Pensate per momenti di comfort assoluto.",
      price: "€165",
      imageUrl: "https://manebi.com/cdn/shop/files/R84KL_4.jpg?v=1756724472",
      productUrl: "https://manebi.com/it/products/suede-winter-boat-shoes-cortina-cocoa-r57kf",
      tags: ["shoes", "fur", "women"],
    },
    {
      id: "p10",
      name: "Espadrillas con Doppia Suola in Velluto Monaco",
      description: "Lussuose espadrillas in velluto color blu navy.",
      price: "€135",
      imageUrl: "https://manebi.com/cdn/shop/files/Z80D0_7622.jpg?v=1755002408",
      productUrl: "https://manebi.com/it/products/velvet-double-sole-espadrilles-monaco-navy-blue-z80d0",
      tags: ["shoes", "velvet", "women"],
    },
    {
      id: "p11",
      name: "Friulane Mary Jane in Velluto Monaco",
      description: "Una versione romantica e contemporanea della classica friulana.",
      price: "€155",
      imageUrl: "https://manebi.com/cdn/shop/files/Z73KK_6707_b01c15af-383f-4fdc-af1c-6a8554a33948.jpg?v=1754993540",
      productUrl: "https://manebi.com/it/products/silk-velvet-mary-jane-monaco-bordeaux-z82mj",
      tags: ["shoes", "bordeaux", "women"],
    },
    {
      id: "p12",
      name: "Ballerine in Nappa Canyon",
      description: "Eleganza essenziale e comfort quotidiano.",
      price: "€215",
      imageUrl: "https://manebi.com/cdn/shop/files/Q91GF_7453.jpg?v=1755001712",
      productUrl: "https://manebi.com/it/products/nappa-leather-ballerina-canyon-black-q91gf",
      tags: ["shoes", "black", "women"],
    },
    {
      id: "p13",
      name: "Ballerine in Pelle Scamosciata con Cinturino Monaco",
      description: "Porta un tocco di vivacità nel tuo guardaroba estivo con queste ballerine blu navy.",
      price: "€135",
      imageUrl: "https://manebi.com/cdn/shop/files/MARYJANEVELLUTOBLU_65541.jpg?v=1755001489",
      productUrl:
        "https://manebi.com/it/products/velvet-flat-ballerina-with-strap-monaco-navy-blue-z80bp",
      tags: ["shoes", "velvet", "women"],
    },
    {
      id: "p14",
      name: "Suede With Faux Fur Slippers Cortina",
      description: "Lasciati avvolgere dalla morbidezza delle nostre pantofole.",
      price: "€115",
      imageUrl: "https://manebi.com/cdn/shop/files/0282.jpg?v=1752752112",
      productUrl: "https://manebi.com/it/products/loafers-cortina-washed-beige-1-r61lw",
      tags: ["shoes", "fur", "women"],
    },
  ];
  