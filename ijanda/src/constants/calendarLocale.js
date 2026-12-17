import { LocaleConfig } from 'react-native-calendars';
import { MONTHS, MONTHS_SHORT, WEEKDAYS, WEEKDAYS_SHORT } from '../utils/dates';

// Idioma español para react-native-calendars. Se importa una vez desde la pantalla
// de Eventos. Además de los nombres visibles, define cómo leen los lectores de
// pantalla cada día: "Hoy, miércoles 17 de diciembre de 2026, 1 evento".
LocaleConfig.locales.es = {
    monthNames: MONTHS,
    monthNamesShort: MONTHS_SHORT,
    dayNames: WEEKDAYS,
    dayNamesShort: WEEKDAYS_SHORT,
    today: 'Hoy,',
    // Formato de XDate: el texto entre comillas simples es literal.
    formatAccessibilityLabel: "dddd d 'de' MMMM 'de' yyyy",
};

LocaleConfig.defaultLocale = 'es';

export default LocaleConfig;
