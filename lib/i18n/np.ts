export const t = {
  login: 'लगइन',
  phone: 'फोन नम्बर',
  password: 'पासवर्ड',
  submit: 'पेश गर्नुहोस्',
  register: 'दर्ता गर्नुहोस्',

  name: 'नाम',
  school_name: 'विद्यालयको नाम',
  role: 'भूमिका',
  role_teacher: 'शिक्षक',
  role_parent: 'अभिभावक',
  create_account: 'खाता बनाउनुहोस्',
  have_account: 'पहिले नै खाता छ?',
  no_account: 'खाता छैन?',
  loading: 'पर्खनुहोस्...',

  error_phone: 'मान्य फोन नम्बर हाल्नुहोस् (९८XXXXXXXX)',
  error_password_short: 'पासवर्ड कम्तिमा ६ अक्षरको हुनुपर्छ',
  error_name: 'नाम आवश्यक छ',
  error_school_name: 'विद्यालयको नाम आवश्यक छ',
  error_credentials: 'फोन वा पासवर्ड मिलेन',
  error_email_confirmation:
    'इमेल पुष्टिकरण Supabase मा असक्षम गर्नुहोस् (Auth > Providers > Email > Confirm email)',
  error_phone_taken: 'यो फोन नम्बर पहिले नै दर्ता छ',
  error_generic: 'केही समस्या भयो, फेरि प्रयास गर्नुहोस्',

  greeting: 'नमस्ते',
  total_children: 'कुल बालबालिका',
  present_today: 'आज उपस्थित',
  pending_reports: 'बाँकी रिपोर्ट',
  quick_actions: 'छिटो कार्यहरू',
  attendance: 'हाजिरी',
  log_meal: 'खाना दर्ता',
  log_nap: 'सुताइ दर्ता',
  capture_photo: 'फोटो खिच्ने',
  recent_activity: 'भर्खरका गतिविधि',
  no_activity: 'कुनै गतिविधि छैन',
  ate_tiffin: 'ले टिफिन खायो',
  ate_lunch: 'ले खाजा खायो',
  photo_added: 'को फोटो थपियो',
  no_school:
    'तपाईंको खाता कुनै विद्यालयमा जोडिएको छैन। कृपया प्रशासकलाई सम्पर्क गर्नुहोस्।',

  present: 'उपस्थित',
  absent: 'अनुपस्थित',
  late: 'ढिलो',
  save: 'सुरक्षित गर्नुहोस्',
  mark_all: 'सबै उपस्थित',
  attendance_saved: 'हाजिरी सुरक्षित भयो',
  no_children: 'कुनै बालबालिका छैन',
} as const

export type TranslationKey = keyof typeof t
