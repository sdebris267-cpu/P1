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
} as const

export type TranslationKey = keyof typeof t
