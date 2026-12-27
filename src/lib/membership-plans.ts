export const makerPlans = [
  { slug: "maker-light", name: "Maker Light", price: 44, hours: 2, monthlyHours: "8 hours 40 minutes", rate: "5.08", upfront: 220, intro: "A regular place for creativity in your week.", access: "During studio opening hours, subject to availability." },
  { slug: "maker-light-daytime", name: "Maker Light Daytime", price: 35, hours: 2, monthlyHours: "8 hours 40 minutes", rate: "4.04", upfront: 175, intro: "Creative time while your weekdays are your own.", access: "Monday to Friday, with sessions ending by 16:00." },
  { slug: "maker-plus", name: "Maker Plus", price: 75, hours: 4, monthlyHours: "17 hours 20 minutes", rate: "4.33", upfront: 375, intro: "More time to explore and develop your projects.", access: "During studio opening hours, subject to availability." },
] as const;

export const additionalPlans = [
  { slug: "flexible-maker-10", name: "Flexible Maker 10", price: "€65", description: "10 studio hours to use within three months." },
  { slug: "flexible-maker-20", name: "Flexible Maker 20", price: "€120", description: "20 studio hours to use within three months." },
  { slug: "home-maker-6", name: "Home Maker 6", price: "€60 for six months", description: "Make at home and use the studio for glazing, firing and eligible independent work. Includes six studio hours. Pottery wheel access is excluded." },
  { slug: "home-maker-12", name: "Home Maker 12", price: "€100 for 12 months", description: "Make at home and use the studio for glazing, firing and eligible independent work. Includes 12 studio hours. Pottery wheel access is excluded." },
  { slug: "unlimited-maker", name: "Unlimited Maker", price: "By enquiry", description: "For frequent independent makers. Studio access is subject to availability and studio approval. Materials and firing are charged separately." },
] as const;

export const membershipPlans = [
  ...makerPlans.map(plan => ({
    ...plan,
    price: `€${plan.price} per month or €${plan.upfront} prepaid for six months`,
    description: `${plan.monthlyHours} of studio time added monthly. Equivalent to ${plan.hours} hours a week. Use your available hours flexibly. ${plan.hours * 26} studio hours over six months. Monthly plans have an initial six-month commitment. ${plan.access}`,
  })),
  ...additionalPlans,
];
