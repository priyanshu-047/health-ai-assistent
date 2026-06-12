// All requests go through the Spring Boot backend at localhost:8080 (proxied via Vite as /api).
// The backend forwards plan/medical calls to the external AI services and adds auth/persistence.

const BASE = '/api';

const authHeader = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// ─── Auth ──────────────────────────────────────────────────────────────────────

export const registerUser = async ({ name, email, password }) => {
  const res = await fetch(`${BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  });
  return res.json();
};

export const loginUser = async ({ email, password }) => {
  const res = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return res.json();
};

// ─── Meal Plans ────────────────────────────────────────────────────────────────

export const generateAdultPlan = async (formData) => {
  try {
    const res = await fetch(`${BASE}/plans/adult`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeader() },
      body: JSON.stringify(formData),
    });
    if (!res.ok) throw new Error(`Server error: ${res.status}`);
    return res.json();
  } catch (error) {
    console.error('Error generating adult plan:', error);
    return { calories: 2200, protein: '120g', carbs: '250g', fats: '65g', water: '2.5L', mealPlan: error.message };
  }
};

export const generateChildPlan = async (formData) => {
  try {
    const res = await fetch(`${BASE}/plans/child`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeader() },
      body: JSON.stringify(formData),
    });
    if (!res.ok) throw new Error(`Server error: ${res.status}`);
    return res.json();
  } catch (error) {
    console.error('Error generating child plan:', error);
    return { mealPlan: error.message };
  }
};

export const getSavedPlans = async () => {
  const res = await fetch(`${BASE}/plans`, { headers: authHeader() });
  return res.json();
};

export const deleteSavedPlan = async (id) => {
  const res = await fetch(`${BASE}/plans/${id}`, {
    method: 'DELETE',
    headers: authHeader(),
  });
  return res.json();
};

// ─── Medical Analyzer ──────────────────────────────────────────────────────────

export const analyzeMedicalText = async (reportText, analysisType = 'auto') => {
  try {
    const res = await fetch(`${BASE}/medical/text`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeader() },
      body: JSON.stringify({ report_text: reportText, analysis_type: analysisType }),
    });
    if (!res.ok) throw new Error(`Medical text analysis error: ${res.status}`);
    return res.json();
  } catch (error) {
    console.error('Error analyzing medical text:', error);
    return { success: false, status: 'ERROR', accuracy: 0, urgency: 'UNKNOWN', recommendations: {}, full_analysis: '', error: error.message };
  }
};

export const analyzeMedicalImage = async (file, reportText = null, analysisType = 'auto') => {
  try {
    const formData = new FormData();
    formData.append('file', file);
    if (reportText) formData.append('report_text', reportText);
    formData.append('analysis_type', analysisType);
    const res = await fetch(`${BASE}/medical/image`, {
      method: 'POST',
      headers: authHeader(),
      body: formData,
    });
    if (!res.ok) throw new Error(`Medical image analysis error: ${res.status}`);
    return res.json();
  } catch (error) {
    console.error('Error analyzing medical image:', error);
    return { success: false, status: 'ERROR', accuracy: 0, urgency: 'UNKNOWN', recommendations: {}, full_analysis: '', error: error.message };
  }
};

export const analyzeMedicalBoth = async (file, reportText, analysisType = 'auto') => {
  try {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('report_text', reportText);
    formData.append('analysis_type', analysisType);
    const res = await fetch(`${BASE}/medical/both`, {
      method: 'POST',
      headers: authHeader(),
      body: formData,
    });
    if (!res.ok) throw new Error(`Medical analysis error: ${res.status}`);
    return res.json();
  } catch (error) {
    console.error('Error analyzing medical report:', error);
    return { success: false, status: 'ERROR', accuracy: 0, urgency: 'UNKNOWN', recommendations: {}, full_analysis: '', error: error.message };
  }
};

export const checkMedicalAnalyzerHealth = async () => {
  try {
    const res = await fetch(`${BASE}/medical/health`);
    return res.ok;
  } catch {
    return false;
  }
};

export const getMedicalAnalyzerInfo = async () => {
  try {
    const res = await fetch(`${BASE}/medical/info`);
    if (!res.ok) throw new Error(`Info API error: ${res.status}`);
    return res.json();
  } catch (error) {
    console.error('Error fetching medical analyzer info:', error);
    return null;
  }
};
