// Pre-loaded from NewLife_Budget_1.pdf — Feb-June 2026 analysis
// Parent categories first, then sub-categories grouped by parent

export const PARENT_SEEDS = [
  { ref: 'housing',   name: 'Housing',       icon: '🏡', group_name: 'Housing'       },
  { ref: 'transport', name: 'Transportation', icon: '🚘', group_name: 'Transportation' },
  { ref: 'subs',      name: 'Subscriptions', icon: '📱', group_name: 'Subscriptions'  },
  { ref: 'debt',      name: 'Debt Payments', icon: '💳', group_name: 'Debt Payments'  },
  { ref: 'personal',  name: 'Personal',      icon: '🌟', group_name: 'Personal'       },
]

export const SUB_SEEDS = [
  // Housing
  { parent_ref:'housing',   name:'Rent',               icon:'🏠', planned:650,   due_day:1,  is_weekly:false, weekly_amount:0 },
  { parent_ref:'housing',   name:'Water / Sewer',      icon:'💧', planned:75,    due_day:22, is_weekly:false, weekly_amount:0 },
  { parent_ref:'housing',   name:'Spectrum Internet',  icon:'📡', planned:90,    due_day:20, is_weekly:false, weekly_amount:0 },
  // Transportation
  { parent_ref:'transport', name:'Escape — Payment',   icon:'🚗', planned:400,   due_day:25, is_weekly:false, weekly_amount:0 },
  { parent_ref:'transport', name:'Escape — Insurance', icon:'🛡️', planned:187,   due_day:13, is_weekly:false, weekly_amount:0 },
  { parent_ref:'transport', name:'Edge — Payment',     icon:'🚙', planned:378,   due_day:25, is_weekly:false, weekly_amount:0 },
  { parent_ref:'transport', name:'Edge — Insurance',   icon:'🛡️', planned:241,   due_day:24, is_weekly:false, weekly_amount:0 },
  // Subscriptions
  { parent_ref:'subs', name:'YouTube',         icon:'▶️', planned:17,    due_day:25, is_weekly:false, weekly_amount:0 },
  { parent_ref:'subs', name:'Claude AI',       icon:'🤖', planned:20,    due_day:10, is_weekly:false, weekly_amount:0 },
  { parent_ref:'subs', name:'ChatGPT',         icon:'💬', planned:20,    due_day:10, is_weekly:false, weekly_amount:0 },
  { parent_ref:'subs', name:'Peacock',         icon:'📺', planned:11.99, due_day:21, is_weekly:false, weekly_amount:0 },
  { parent_ref:'subs', name:'HBO Max',         icon:'🎬', planned:2.99,  due_day:27, is_weekly:false, weekly_amount:0 },
  { parent_ref:'subs', name:'Amazon Music',    icon:'🎵', planned:19.99, due_day:23, is_weekly:false, weekly_amount:0 },
  { parent_ref:'subs', name:'Amazon Prime',    icon:'📦', planned:7.41,  due_day:19, is_weekly:false, weekly_amount:0 },
  { parent_ref:'subs', name:'Microsoft 365',   icon:'💻', planned:13.77, due_day:25, is_weekly:false, weekly_amount:0 },
  { parent_ref:'subs', name:'Blink Fitness',   icon:'🏋️', planned:11.99, due_day:27, is_weekly:false, weekly_amount:0 },
  { parent_ref:'subs', name:'Crunchyroll',     icon:'🎮', planned:9.99,  due_day:1,  is_weekly:false, weekly_amount:0 },
  // Debt Payments
  { parent_ref:'debt', name:'OpenSky CC',       icon:'💳', planned:55,  due_day:28, is_weekly:false, weekly_amount:0 },
  { parent_ref:'debt', name:'CitiBank / Costco',icon:'💳', planned:256, due_day:27, is_weekly:false, weekly_amount:0 },
  { parent_ref:'debt', name:'Capital One',      icon:'💳', planned:90,  due_day:28, is_weekly:false, weekly_amount:0 },
  { parent_ref:'debt', name:'Quicksilver',      icon:'💳', planned:45,  due_day:6,  is_weekly:false, weekly_amount:0 },
  { parent_ref:'debt', name:'Merrick CC',       icon:'💳', planned:27,  due_day:27, is_weekly:false, weekly_amount:0 },
  { parent_ref:'debt', name:'United Loan',      icon:'🧾', planned:130, due_day:6,  is_weekly:false, weekly_amount:0 },
  { parent_ref:'debt', name:'Consumer / Synch', icon:'🧾', planned:160, due_day:6,  is_weekly:false, weekly_amount:0 },
  { parent_ref:'debt', name:'Affirm',           icon:'🧾', planned:60,  due_day:10, is_weekly:false, weekly_amount:0 },
  { parent_ref:'debt', name:'Acima Financing',  icon:'🧾', planned:205, due_day:10, is_weekly:false, weekly_amount:0 },
  { parent_ref:'debt', name:'Zzounds Music',    icon:'🎸', planned:34,  due_day:28, is_weekly:false, weekly_amount:0 },
  // Personal
  { parent_ref:'personal', name:'Groceries',       icon:'🛒', planned:160, due_day:null, is_weekly:true,  weekly_amount:40  },
  { parent_ref:'personal', name:'Gas',             icon:'⛽', planned:160, due_day:null, is_weekly:true,  weekly_amount:40  },
  { parent_ref:'personal', name:'Heather',         icon:'👤', planned:125, due_day:28,   is_weekly:false, weekly_amount:0   },
  { parent_ref:'personal', name:'GLB Eye / Health',icon:'👓', planned:35,  due_day:7,    is_weekly:false, weekly_amount:0   },
  { parent_ref:'personal', name:'HomeDepot / Misc',icon:'🏪', planned:50,  due_day:null, is_weekly:false, weekly_amount:0   },
]
