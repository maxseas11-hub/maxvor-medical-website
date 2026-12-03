export function rfqRequirements(message, language) {
  const details = message || 'Standard catalog request';
  return language === 'en' ? details : `[Website language: ${language}] ${details}`;
}
