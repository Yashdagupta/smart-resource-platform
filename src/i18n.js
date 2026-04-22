import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      "app": {
        "coordinator_view": "Coordinator View",
        "volunteer_view": "Volunteer View",
        "online": "Online",
        "offline": "Offline",
        "pending": "pending"
      },
      "coordinator": {
        "title": "Coordinator Workspace",
        "subtitle": "Manage community needs and deploy volunteers effectively.",
        "export_csv": "Export CSV",
        "report_need": "Report Need",
        "active_reports": "Active Reports",
        "critical_urgency": "Critical Urgency",
        "deployed_volunteers": "Deployed Volunteers",
        "geographic_heatmap": "Geographic Heatmap (Beta)",
        "prioritized_queue": "Prioritized Needs Queue",
        "staffing": "Staffing",
        "find_match": "Find Match"
      },
      "volunteer": {
        "title": "My Task Feed",
        "subtitle": "Tasks prioritized by your skills and proximity.",
        "verified_skills": "verified skills",
        "miles_away": "miles away",
        "spots_remaining": "spots remaining",
        "accept_task": "Accept Task"
      },
      "form": {
        "new_report": "New Need Report",
        "offline_warning": "Offline - Will Sync Later",
        "title_label": "Title",
        "category_label": "Category",
        "urgency_label": "Urgency",
        "location_label": "Location",
        "volunteers_needed": "Volunteers Needed",
        "description": "Description",
        "save_report": "Save Report"
      },
      "smart_match": {
        "title": "Smart Match",
        "subtitle": "Showing best available matches based on skills and proximity.",
        "match": "Match",
        "miles_away": "miles away",
        "skills": "Skills",
        "assign": "Assign to Task"
      }
    }
  },
  es: {
    translation: {
      "app": {
        "coordinator_view": "Vista de Coordinador",
        "volunteer_view": "Vista de Voluntario",
        "online": "En línea",
        "offline": "Desconectado",
        "pending": "pendientes"
      },
      "coordinator": {
        "title": "Espacio del Coordinador",
        "subtitle": "Gestiona las necesidades de la comunidad y despliega voluntarios eficazmente.",
        "export_csv": "Exportar CSV",
        "report_need": "Reportar Necesidad",
        "active_reports": "Reportes Activos",
        "critical_urgency": "Urgencia Crítica",
        "deployed_volunteers": "Voluntarios Desplegados",
        "geographic_heatmap": "Mapa de Calor Geográfico (Beta)",
        "prioritized_queue": "Cola de Necesidades Priorizada",
        "staffing": "Personal",
        "find_match": "Buscar Compatibilidad"
      },
      "volunteer": {
        "title": "Mi Fuente de Tareas",
        "subtitle": "Tareas priorizadas por tus habilidades y proximidad.",
        "verified_skills": "habilidades verificadas",
        "miles_away": "millas de distancia",
        "spots_remaining": "lugares restantes",
        "accept_task": "Aceptar Tarea"
      },
      "form": {
        "new_report": "Nuevo Reporte de Necesidad",
        "offline_warning": "Desconectado - Se sincronizará luego",
        "title_label": "Título",
        "category_label": "Categoría",
        "urgency_label": "Urgencia",
        "location_label": "Ubicación",
        "volunteers_needed": "Voluntarios Necesarios",
        "description": "Descripción",
        "save_report": "Guardar Reporte"
      },
      "smart_match": {
        "title": "Compatibilidad Inteligente",
        "subtitle": "Mostrando las mejores compatibilidades basadas en habilidades y proximidad.",
        "match": "Compatibilidad",
        "miles_away": "millas de distancia",
        "skills": "Habilidades",
        "assign": "Asignar a Tarea"
      }
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: "en", // English as absolute primary priority
    fallbackLng: "en",
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
