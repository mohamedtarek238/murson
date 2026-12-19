const EGYPTIAN_MOBILE = /^(?:\+20|0020|0)?1[0125]\d{8}$/;

const messages = {
  en: {
    fullName: "Enter your full name.",
    phone: "Enter a valid Egyptian mobile number.",
    alternativePhone: "Enter a valid Egyptian mobile number.",
    governorate: "Choose your governorate.",
    city: "Enter your city or district.",
    address: "Enter a complete delivery address.",
    notes: "Keep additional notes under 500 characters.",
  },
  ar: {
    fullName: "يرجى إدخال الاسم بالكامل.",
    phone: "يرجى إدخال رقم هاتف محمول مصري صحيح.",
    alternativePhone: "يرجى إدخال رقم هاتف بديل صحيح.",
    governorate: "يرجى اختيار المحافظة.",
    city: "يرجى إدخال المدينة أو المنطقة.",
    address: "يرجى إدخال عنوان توصيل كامل.",
    notes: "يرجى ألا تتجاوز الملاحظات ٥٠٠ حرف.",
  },
};

export function normalizePhone(phone) {
  return phone
    .trim()
    .replace(/[٠-٩۰-۹]/g, (digit) => {
      const codePoint = digit.codePointAt(0);
      const zero = codePoint >= 0x06f0 ? 0x06f0 : 0x0660;
      return String(codePoint - zero);
    })
    .replace(/[\s()-]/g, "");
}

export function isValidEgyptianMobile(phone) {
  return EGYPTIAN_MOBILE.test(normalizePhone(phone));
}

export function validateOrder(values, language = "en") {
  const errors = {};
  const copy = messages[language] || messages.en;

  if (values.fullName.trim().length < 2) {
    errors.fullName = copy.fullName;
  }
  if (!isValidEgyptianMobile(values.phone)) {
    errors.phone = copy.phone;
  }
  if (
    values.alternativePhone.trim() &&
    !isValidEgyptianMobile(values.alternativePhone)
  ) {
    errors.alternativePhone = copy.alternativePhone;
  }
  if (!values.governorate) {
    errors.governorate = copy.governorate;
  }
  if (values.city.trim().length < 2) {
    errors.city = copy.city;
  }
  if (values.address.trim().length < 8) {
    errors.address = copy.address;
  }
  if (values.notes.length > 500) {
    errors.notes = copy.notes;
  }

  return errors;
}
