export type Language = 'en' | 'my';

export interface Translations {
  langName: string;
  nav: {
    estimator: string;
    cutList: string;
    methodology: string;
    savedLog: string;
    uploadPhoto: string;
  };
  hero: {
    title: string;
    subtitle: string;
  };
  photoPanel: {
    title: string;
    subtitle: string;
    replacePhoto: string;
    dropPrompt: string;
    dropHint: string;
    previewUnavailable: string;
    photoLoaded: string;
    samplePrompt: string;
    knownHeightLabel: string;
    knownHeightPlaceholder: string;
    scaleButton: string;
    scaleTitle: string;
    quantityLabel: string;
    wasteLabel: string;
    roughStockSuffix: string;
    notesLabel: string;
    notesPlaceholder: string;
    analyzingBtn: string;
    reEstimateBtn: string;
    calculateBtn: string;
  };
  samples: Record<string, { label: string; subtitle: string }>;
  results: {
    errorTitle: string;
    tryAgain: string;
    emptyTitle: string;
    emptyDesc: string;
    step1Code: string;
    step1Title: string;
    step1Desc: string;
    step2Code: string;
    step2Title: string;
    step2Desc: string;
    step3Code: string;
    step3Title: string;
    step3Desc: string;
    saveToLog: string;
    saved: string;
    copy: string;
    copied: string;
    csv: string;
    totalRoughLabel: (unitCount: number, wastePercent: number) => string;
    cubicFeetUnit: string;
    perUnitSuffix: string;
    boardFeet: string;
    bdFtUnit: string;
    netWood: string;
    cuFtUnit: string;
    estWeight: string;
    lbsUnit: string;
    constructionLabel: string;
    calibrationLabel: string;
    cutListTitle: string;
    cutListSubtitle: string;
    addPart: string;
    colUse: string;
    colComponent: string;
    colSize: string;
    colRough: string;
    colEdit: string;
    noComponents: string;
    ofWood: string;
    close: string;
    edit: string;
    pcs: string;
    netLabel: string;
    fieldName: string;
    fieldMaterial: string;
    fieldShape: string;
    fieldQty: string;
    fieldLength: string;
    fieldWidth: string;
    fieldThickness: string;
    defaultNote: string;
    removePart: string;
    done: string;
    perChairTotals: (count: number) => string;
    roughWord: string;
    customShape: (pct: number) => string;
    customPartName: string;
    customPartNote: string;
  };
  materials: {
    solid_lumber: string;
    plywood_sheet: string;
    non_wood: string;
  };
  confidence: {
    high: string;
    medium: string;
    low: string;
  };
  shapes: {
    excluded: string;
    straight: string;
    sculpted: string;
    turned: string;
    curved: string;
    presetStraight: string;
    presetSculpted: string;
    presetTurned: string;
    presetCurved: string;
  };
  methodology: {
    title: string;
    subtitle: string;
    card1Index: string;
    card1Title: string;
    card1Desc: string;
    card2Index: string;
    card2Title: string;
    card2Desc: string;
    card3Index: string;
    card3Title: string;
    card3Desc: string;
  };
  savedLog: {
    title: string;
    subtitle: string;
    combinedTotal: string;
    clearLog: string;
    emptyTitle: string;
    emptyDesc: string;
    colFurniture: string;
    colSpecies: string;
    colUnits: string;
    colWaste: string;
    colNet: string;
    colRough: string;
    colBoardFeet: string;
  };
  footer: {
    brand: string;
    formula: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    langName: 'English',
    nav: {
      estimator: 'Estimator',
      cutList: 'Cut List',
      methodology: 'Methodology',
      savedLog: 'Saved Log',
      uploadPhoto: 'Upload Photo',
    },
    hero: {
      title: 'Estimate cubic feet of lumber from a furniture photo',
      subtitle:
        'Upload a dining chair or wooden furniture photograph to generate a part-by-part cut list, net wood volume, and rough lumber requirement in cubic feet (ft³) and board feet.',
    },
    photoPanel: {
      title: 'Furniture Photo',
      subtitle: 'Drop, paste, or select a photo of a dining chair or wood piece',
      replacePhoto: 'Replace Photo',
      dropPrompt: 'Click to upload or drag a chair photo here',
      dropHint:
        'Three-quarter front angles work best so legs, seat thickness, aprons, and backrest slats are clearly visible.',
      previewUnavailable: 'Preview unavailable',
      photoLoaded: 'Furniture Photo Loaded',
      samplePrompt: 'Or test with a studio sample',
      knownHeightLabel: 'Known Height (in, optional)',
      knownHeightPlaceholder: 'Auto (~34 in)',
      scaleButton: 'Scale',
      scaleTitle: 'Rescale existing parts proportionally to this height',
      quantityLabel: 'Project Quantity (Units)',
      wasteLabel: 'Mill & Kerf Waste Allowance',
      roughStockSuffix: 'rough stock',
      notesLabel: 'Construction Notes (optional)',
      notesPlaceholder: 'e.g., Solid oak seat, upholstered pad, 1.75 in thick saddle seat',
      analyzingBtn: 'Analyzing Chair Geometry...',
      reEstimateBtn: 'Re-Estimate Lumber Volume',
      calculateBtn: 'Calculate Lumber (ft³)',
    },
    samples: {
      windsor: { label: 'Windsor Oak Chair', subtitle: 'Spindle back · Saddle seat' },
      midcentury: { label: 'Mid-Century Walnut', subtitle: 'Tapered legs · Curved crest' },
      shaker: { label: 'Shaker Ladder-Back', subtitle: 'Cherry frame · Rush seat' },
    },
    results: {
      errorTitle: 'Unable to Estimate Lumber Volume',
      tryAgain: 'Try Again',
      emptyTitle: 'Lumber Volume & Cut List Output',
      emptyDesc:
        'Upload a photograph of a dining chair or select one of the studio samples on the left. TimberScale identifies each wooden component, estimates blank dimensions in inches, and calculates total cubic feet and board feet of lumber required.',
      step1Code: '01. Identify Parts',
      step1Title: 'Legs, rails, aprons & seat',
      step1Desc:
        'Separates solid wood lumber from woven rush, fabric upholstery, or metal brackets.',
      step2Code: '02. Volume Math',
      step2Title: 'Cubic feet & board feet',
      step2Desc: 'Computes both net shaped volume and rough lumber stock with milling waste.',
      step3Code: '03. Editable Cut List',
      step3Title: 'Adjust any blank size',
      step3Desc: 'Override dimensions, scale to a measured height, or export CSV for the mill.',
      saveToLog: 'Save to Log',
      saved: 'Saved',
      copy: 'Copy',
      copied: 'Copied',
      csv: 'CSV',
      totalRoughLabel: (count, waste) =>
        `Total Rough Lumber Needed (${count} ${count === 1 ? 'chair' : 'chairs'}, +${waste}% waste)`,
      cubicFeetUnit: 'cubic feet (ft³)',
      perUnitSuffix: 'ft³ per unit',
      boardFeet: 'Board Feet',
      bdFtUnit: 'bd ft',
      netWood: 'Net Wood',
      cuFtUnit: 'ft³',
      estWeight: 'Est. Weight',
      lbsUnit: 'lbs',
      constructionLabel: 'Construction:',
      calibrationLabel: 'Calibration notes:',
      cutListTitle: 'Component Cut List (Per Chair)',
      cutListSubtitle: 'Click any row to adjust part dimensions, quantity, or profile',
      addPart: 'Add Part',
      colUse: 'Use',
      colComponent: 'Component',
      colSize: 'Qty & Blank Size (L × W × T)',
      colRough: 'Rough ft³',
      colEdit: 'Edit',
      noComponents: 'No components listed. Click "Add Part" to enter dimensions manually.',
      ofWood: 'of wood',
      close: 'Close',
      edit: 'Edit',
      pcs: 'pcs',
      netLabel: 'net',
      fieldName: 'Component Name',
      fieldMaterial: 'Material',
      fieldShape: 'Shaping / Profile',
      fieldQty: 'Quantity (pcs)',
      fieldLength: 'Length (in)',
      fieldWidth: 'Width (in)',
      fieldThickness: 'Thickness (in)',
      defaultNote: 'Adjust blank dimensions in inches to recalculate cubic feet.',
      removePart: 'Remove Part',
      done: 'Done',
      perChairTotals: (count) => `Per-Chair Totals (${count} wood parts)`,
      roughWord: 'rough',
      customShape: (pct) => `Custom (${pct}%)`,
      customPartName: 'Custom Wood Part',
      customPartNote: 'Added manually',
    },
    materials: {
      solid_lumber: 'Solid Wood',
      plywood_sheet: 'Sheet / Ply',
      non_wood: 'Non-Wood',
    },
    confidence: {
      high: 'High Confidence',
      medium: 'Medium Confidence',
      low: 'Low Confidence',
    },
    shapes: {
      excluded: 'Excluded',
      straight: 'Straight',
      sculpted: 'Sculpted',
      turned: 'Turned',
      curved: 'Curved',
      presetStraight: 'Straight / Square (100%)',
      presetSculpted: 'Tapered / Sculpted (85%)',
      presetTurned: 'Turned Round (79%)',
      presetCurved: 'Steam-Bent / Curved (65%)',
    },
    methodology: {
      title: 'How Cubic Feet of Lumber Are Calculated',
      subtitle:
        'TimberScale separates finished wood geometry from the rough-sawn lumber blanks needed in the shop so you know both the material inside the chair and what to order at the lumberyard.',
      card1Index: '01. Blank Volume',
      card1Title: 'L × W × T ÷ 1,728',
      card1Desc:
        'Each component is measured as a rectangular milling blank in inches and divided by 1,728 cubic inches per cubic foot. One cubic foot equals 12 board feet.',
      card2Index: '02. Shape Factor',
      card2Title: 'Net Wood vs. Turned Stock',
      card2Desc:
        'Turned cylindrical spindles (π/4 ≈ 0.785), sculpted saddle seats (~0.85), and steam-bent crest rails (~0.65) remove material from square blanks. Non-wood seats are excluded.',
      card3Index: '03. Mill & Kerf Waste',
      card3Title: 'Rough Stock Allowance',
      card3Desc:
        'Hardwood purchasing requires 15–25% extra volume for saw kerf, planing, end-checks, and grain matching. Adjust the allowance to match your shop yield.',
    },
    savedLog: {
      title: 'Saved Lumber Log',
      subtitle: 'Compare chair styles or combine pieces into a single dining set lumber order.',
      combinedTotal: 'Combined Order Total',
      clearLog: 'Clear Log',
      emptyTitle: 'No saved estimates yet',
      emptyDesc:
        'Run an analysis above and click "Save to Log" to track multiple pieces here.',
      colFurniture: 'Furniture',
      colSpecies: 'Species',
      colUnits: 'Units',
      colWaste: 'Waste',
      colNet: 'Net ft³',
      colRough: 'Rough ft³',
      colBoardFeet: 'Board Feet',
    },
    footer: {
      brand: 'TimberScale · Woodworking Lumber Estimator',
      formula: '1 ft³ = 1,728 in³ = 12 bd ft',
    },
  },
  my: {
    langName: 'မြန်မာ',
    nav: {
      estimator: 'တွက်ချက်စက်',
      cutList: 'ဖြတ်တောက်စာရင်း',
      methodology: 'တွက်ချက်ပုံ',
      savedLog: 'သိမ်းဆည်းမှတ်တမ်း',
      uploadPhoto: 'ဓာတ်ပုံတင်ရန်',
    },
    hero: {
      title: 'ပရိဘောဂဓာတ်ပုံမှ သစ်ကုဗပေ (Cubic Feet) တွက်ချက်ပါ',
      subtitle:
        'ထမင်းစားကုလားထိုင် သို့မဟုတ် သစ်သားပရိဘောဂဓာတ်ပုံကို တင်၍ အစိတ်အပိုင်းအလိုက် ဖြတ်တောက်စာရင်း၊ အသားတင်သစ်ထုထည်နှင့် လိုအပ်သော သစ်ကုဗပေ (ft³) နှင့် ဘုတ်ပေ (bd ft) ကို တွက်ချက်ပါ။',
    },
    photoPanel: {
      title: 'ပရိဘောဂဓာတ်ပုံ',
      subtitle: 'ထမင်းစားကုလားထိုင် သို့မဟုတ် သစ်သားပစ္စည်းပုံကို ဆွဲထည့်ပါ သို့မဟုတ် ရွေးချယ်ပါ',
      replacePhoto: 'ပုံအသစ်ပြောင်းရန်',
      dropPrompt: 'ဓာတ်ပုံတင်ရန် နှိပ်ပါ သို့မဟုတ် ဤနေရာသို့ ဆွဲထည့်ပါ',
      dropHint:
        'ခြေထောက်၊ ထိုင်ခုံအထူ၊ ဘေးတန်းနှင့် နောက်မှီတန်းများ ထင်ရှားစွာမြင်ရသော ဘေးတစောင်းမြင်ကွင်းပုံများသည် အတိကျဆုံး တွက်ချက်ပေးနိုင်ပါသည်။',
      previewUnavailable: 'ပုံပြသ၍ မရပါ',
      photoLoaded: 'ပရိဘောဂဓာတ်ပုံ တင်ပြီးပါပြီ',
      samplePrompt: 'သို့မဟုတ် နမူနာပုံများဖြင့် စမ်းသပ်ကြည့်ပါ',
      knownHeightLabel: 'သိရှိထားသော အမြင့် (လက်မ - ထည့်နိုင်သည်)',
      knownHeightPlaceholder: 'အလိုအလျောက် (~34 in)',
      scaleButton: 'ချိန်ညှိရန်',
      scaleTitle: 'လက်ရှိအစိတ်အပိုင်းများကို ဤအမြင့်အတိုင်း အချိုးကျ ချိန်ညှိရန်',
      quantityLabel: 'အရေအတွက် (လုံး/ခု)',
      wasteLabel: 'လွှစာနှင့် အလေအလွင့် ရာခိုင်နှုန်း',
      roughStockSuffix: 'အကြမ်းသစ်အပို',
      notesLabel: 'တည်ဆောက်ပုံ မှတ်ချက် (ထည့်နိုင်သည်)',
      notesPlaceholder: 'ဥပမာ - ကျွန်းသားအစစ်ထိုင်ခုံ၊ ကူရှင်ထိုင်ခုံဖုံး၊ ၁.၇၅ လက်မထု',
      analyzingBtn: 'ပရိဘောဂပုံစံကို စစ်ဆေးတွက်ချက်နေသည်...',
      reEstimateBtn: 'သစ်ထုထည် ပြန်လည်တွက်ချက်ရန်',
      calculateBtn: 'သစ်ကုဗပေ (ft³) တွက်ချက်ရန်',
    },
    samples: {
      windsor: { label: 'ဝင်ဆာ ဝက်သစ်ချကုလားထိုင်', subtitle: 'ဒေါက်တိုင်နောက်မှီ · ထွင်းထိုင်ခုံ' },
      midcentury: { label: 'ခေတ်လယ် ဝေါလ်နတ်ကုလားထိုင်', subtitle: 'ခြေသွယ်ပုံစံ · ကွေးညွတ်နောက်မှီ' },
      shaker: { label: 'ရှိတ်ကာ လှေကားနောက်မှီ', subtitle: 'ချယ်ရီသားဘောင် · ကြိမ်ယက်ထိုင်ခုံ' },
    },
    results: {
      errorTitle: 'သစ်ထုထည် တွက်ချက်၍ မရပါ',
      tryAgain: 'ထပ်မံကြိုးစားရန်',
      emptyTitle: 'သစ်ထုထည်နှင့် ဖြတ်တောက်စာရင်း ရလဒ်',
      emptyDesc:
        'ဘယ်ဘက်တွင် ထမင်းစားကုလားထိုင် ဓာတ်ပုံတင်ပါ သို့မဟုတ် နမူနာပုံတစ်ပုံကို ရွေးချယ်ပါ။ TimberScale သည် သစ်သားအစိတ်အပိုင်းတစ်ခုချင်းစီကို ခွဲခြားပြီး လက်မဖြင့် အတိုင်းအတာများ ခန့်မှန်းကာ လိုအပ်သော သစ်ကုဗပေနှင့် ဘုတ်ပေကို တွက်ချက်ပေးပါမည်။',
      step1Code: '၀၁။ အစိတ်အပိုင်းခွဲခြားခြင်း',
      step1Title: 'ခြေထောက်၊ ဘေးတန်းနှင့် ထိုင်ခုံ',
      step1Desc:
        'သစ်သားအစစ်များကို ကြိမ်ယက်၊ အထည်ကူရှင် သို့မဟုတ် သတ္တုအစိတ်အပိုင်းများမှ ခွဲခြားတွက်ချက်သည်။',
      step2Code: '၀၂။ ထုထည်တွက်ချက်ခြင်း',
      step2Title: 'ကုဗပေနှင့် ဘုတ်ပေ',
      step2Desc:
        'ပုံဖော်ပြီး အသားတင်သစ်ထုထည်နှင့် အလေအလွင့်ပါ အကြမ်းသစ်လိုအပ်ချက် နှစ်မျိုးလုံးကို တွက်ပေးသည်။',
      step3Code: '၀၃။ ပြင်ဆင်နိုင်သော ဖြတ်စာရင်း',
      step3Title: 'အတိုင်းအတာများ ပြင်ဆင်နိုင်ခြင်း',
      step3Desc:
        'အတိုင်းအတာများကို ကိုယ်တိုင်ပြင်ဆင်ခြင်း၊ အမြင့်ဖြင့် အချိုးချခြင်းနှင့် CSV ထုတ်ယူခြင်း ပြုလုပ်နိုင်သည်။',
      saveToLog: 'မှတ်တမ်းသိမ်းရန်',
      saved: 'သိမ်းပြီး',
      copy: 'ကူးယူရန်',
      copied: 'ကူးယူပြီး',
      csv: 'CSV ထုတ်ရန်',
      totalRoughLabel: (count, waste) =>
        `စုစုပေါင်း လိုအပ်သော အကြမ်းသစ် (${count} လုံး၊ အလေအလွင့် +${waste}%)`,
      cubicFeetUnit: 'ကုဗပေ (ft³)',
      perUnitSuffix: 'ft³ (တစ်လုံးလျှင်)',
      boardFeet: 'ဘုတ်ပေ',
      bdFtUnit: 'bd ft',
      netWood: 'အသားတင်သစ်',
      cuFtUnit: 'ft³',
      estWeight: 'ခန့်မှန်းအလေးချိန်',
      lbsUnit: 'ပေါင်',
      constructionLabel: 'တည်ဆောက်ပုံ -',
      calibrationLabel: 'တိုင်းတာမှုမှတ်ချက် -',
      cutListTitle: 'အစိတ်အပိုင်း ဖြတ်တောက်စာရင်း (တစ်လုံးစာ)',
      cutListSubtitle: 'အတိုင်းအတာ၊ အရေအတွက် သို့မဟုတ် ပုံစံကို ပြင်ဆင်ရန် စာကြောင်းကို နှိပ်ပါ',
      addPart: 'အစိတ်အပိုင်းထည့်ရန်',
      colUse: 'သုံး',
      colComponent: 'အစိတ်အပိုင်း',
      colSize: 'အရေအတွက်နှင့် အရွယ်အစား (ရှည် × ဗြက် × ထု)',
      colRough: 'အကြမ်း ft³',
      colEdit: 'ပြင်',
      noComponents: 'အစိတ်အပိုင်း မရှိသေးပါ။ ကိုယ်တိုင်ထည့်ရန် "အစိတ်အပိုင်းထည့်ရန်" ကို နှိပ်ပါ။',
      ofWood: 'သစ်ပါဝင်မှု',
      close: 'ပိတ်ရန်',
      edit: 'ပြင်ရန်',
      pcs: 'ခု',
      netLabel: 'အသားတင်',
      fieldName: 'အစိတ်အပိုင်းအမည်',
      fieldMaterial: 'ပစ္စည်းအမျိုးအစား',
      fieldShape: 'ပုံဖော်မှု / ပုံသဏ္ဌာန်',
      fieldQty: 'အရေအတွက် (ခု)',
      fieldLength: 'အရှည် (လက်မ)',
      fieldWidth: 'ဗြက်/အကျယ် (လက်မ)',
      fieldThickness: 'အထူ (လက်မ)',
      defaultNote: 'ကုဗပေ ပြန်လည်တွက်ချက်ရန် အတိုင်းအတာများကို လက်မဖြင့် ပြင်ဆင်ပါ။',
      removePart: 'ဖယ်ရှားရန်',
      done: 'ပြီးပြီ',
      perChairTotals: (count) => `တစ်လုံးစာ စုစုပေါင်း (သစ်သား ${count} ခု)`,
      roughWord: 'အကြမ်း',
      customShape: (pct) => `ကိုယ်ပိုင် (${pct}%)`,
      customPartName: 'သစ်သားအစိတ်အပိုင်းအသစ်',
      customPartNote: 'ကိုယ်တိုင်ထည့်သွင်းထားသည်',
    },
    materials: {
      solid_lumber: 'သစ်သားအစစ်',
      plywood_sheet: 'အထပ်သား / ဘုတ်',
      non_wood: 'သစ်သားမဟုတ်',
    },
    confidence: {
      high: 'တိကျမှု မြင့်မားသည်',
      medium: 'တိကျမှု အသင့်အတင့်',
      low: 'အကြမ်းဖျင်း ခန့်မှန်းချက်',
    },
    shapes: {
      excluded: 'မပါဝင်',
      straight: 'အဖြောင့်',
      sculpted: 'ထွင်းထု/သွယ်',
      turned: 'တွင်ခုံလုံး',
      curved: 'ကွေးညွတ်',
      presetStraight: 'အဖြောင့် / လေးထောင့် (100%)',
      presetSculpted: 'ခြေသွယ် / ထွင်းထု (85%)',
      presetTurned: 'တွင်ခုံလုံးပုံစံ (79%)',
      presetCurved: 'ပေါင်းကွေး / ကွေးညွတ် (65%)',
    },
    methodology: {
      title: 'သစ်ကုဗပေ (Cubic Feet) တွက်ချက်ပုံ အဆင့်ဆင့်',
      subtitle:
        'TimberScale သည် ပရိဘောဂထဲရှိ အသားတင်သစ်ထုထည်နှင့် သစ်ဆိုင်မှ ဝယ်ယူရမည့် အကြမ်းသစ်ထုထည်ကို ခွဲခြားတွက်ချက်ပေးပါသည်။',
      card1Index: '၀၁။ အကြမ်းတုံး ထုထည်',
      card1Title: 'L × W × T ÷ 1,728',
      card1Desc:
        'အစိတ်အပိုင်းတစ်ခုစီ၏ အရှည် × ဗြက် × အထူ (လက်မ) ကို ၁,၇၂၈ ဖြင့်စား၍ ကုဗပေကို တွက်ချက်သည်။ ၁ ကုဗပေသည် ၁၂ ဘုတ်ပေနှင့် ညီမျှသည်။',
      card2Index: '၀၂။ ပုံသဏ္ဌာန် အချိုး',
      card2Title: 'အသားတင် နှင့် တွင်ခုံပုံဖော်မှု',
      card2Desc:
        'တွင်ခုံလုံးဒေါက်တိုင် (π/4 ≈ 0.785)၊ ထွင်းထားသော ထိုင်ခုံ (~0.85) နှင့် ကွေးထားသော နောက်မှီ (~0.65) တို့သည် လေးထောင့်တုံးမှ အသားလျော့နည်းသွားသည်။ သစ်မဟုတ်သောအပိုင်းများကို ချန်လှပ်သည်။',
      card3Index: '၀၃။ လွှစာနှင့် အလေအလွင့်',
      card3Title: 'အကြမ်းသစ် အပိုတွက်ချက်မှု',
      card3Desc:
        'သစ်ဝယ်ယူရာတွင် လွှဖြတ်စာ၊ ရွေဘော်ထိုးခြင်းနှင့် အနာအဆာဖယ်ရှားခြင်းအတွက် ပုံမှန် ၁၅–၂၅% အပိုထည့်တွက်ရန် လိုအပ်ပါသည်။',
    },
    savedLog: {
      title: 'သိမ်းဆည်းထားသော သစ်စာရင်း',
      subtitle: 'ကုလားထိုင်ပုံစံများကို နှိုင်းယှဉ်ပါ သို့မဟုတ် တစ်စုံစာအတွက် ပေါင်းစည်းတွက်ချက်ပါ။',
      combinedTotal: 'စုစုပေါင်း မှာယူရန်သစ်',
      clearLog: 'စာရင်းရှင်းရန်',
      emptyTitle: 'သိမ်းဆည်းထားသော မှတ်တမ်း မရှိသေးပါ',
      emptyDesc:
        'အပေါ်တွင် တွက်ချက်ပြီးနောက် "မှတ်တမ်းသိမ်းရန်" ကို နှိပ်၍ ဤနေရာတွင် စုစည်းထားနိုင်ပါသည်။',
      colFurniture: 'ပရိဘောဂ',
      colSpecies: 'သစ်အမျိုးအစား',
      colUnits: 'အရေအတွက်',
      colWaste: 'အလေအလွင့်',
      colNet: 'အသားတင် ft³',
      colRough: 'အကြမ်း ft³',
      colBoardFeet: 'ဘုတ်ပေ',
    },
    footer: {
      brand: 'TimberScale · ပရိဘောဂ သစ်ကုဗပေ တွက်ချက်စက်',
      formula: '1 ft³ = 1,728 in³ = 12 bd ft',
    },
  },
};
