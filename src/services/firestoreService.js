import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  INITIAL_ACHIEVEMENTS,
  INITIAL_CERTIFICATIONS,
  INITIAL_CODING_PROFILES,
  INITIAL_EDUCATION,
  INITIAL_EXPERIENCE,
  INITIAL_PROFILE,
  INITIAL_PROJECTS,
  INITIAL_SITE_SETTINGS,
  INITIAL_SKILLS,
} from '../data/initialPortfolioData';
import {
  db,
  handleFirestoreError,
  isFirebaseConfigured,
  isFirestoreOfflineError,
  isPermissionDeniedError,
  OperationType,
} from './firebase';

const MAX_ITEMS = 100;

// Isolated Firestore collection names to avoid any collision with Habit Tracker collections.
export const PORTFOLIO_COLLECTIONS = {
  profile: 'portfolio_profile',
  siteSettings: 'portfolio_siteSettings',
  skills: 'portfolio_skills',
  projects: 'portfolio_projects',
  education: 'portfolio_education',
  certifications: 'portfolio_certifications',
  achievements: 'portfolio_achievements',
  codingProfiles: 'portfolio_codingProfiles',
  experience: 'portfolio_experience',
  contactMessages: 'portfolio_contactMessages',
  mediaFiles: 'portfolio_mediaFiles',
};

function requireDb() {
  if (!isFirebaseConfigured || !db) {
    throw new Error(
      'Firebase is not configured yet. Please configure the VITE_FIREBASE_* environment variables.'
    );
  }
}

function sortByOrder(items) {
  return [...items].sort((a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999));
}

function sanitizeUrl(url, maxLen = 500) {
  const trimmed = (url || '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed.slice(0, maxLen);
  if (/^\/assets\/[a-zA-Z0-9_.\-\/]+$/.test(trimmed)) return trimmed.slice(0, maxLen);
  return '';
}

function slugify(text) {
  return (text || 'project')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 140) || 'project';
}

function getFallbackPortfolioData() {
  return {
    isSeeded: false,
    profile: INITIAL_PROFILE,
    siteSettings: INITIAL_SITE_SETTINGS,
    skills: INITIAL_SKILLS,
    projects: INITIAL_PROJECTS,
    education: INITIAL_EDUCATION,
    certifications: INITIAL_CERTIFICATIONS,
    achievements: INITIAL_ACHIEVEMENTS,
    codingProfiles: INITIAL_CODING_PROFILES,
    experience: INITIAL_EXPERIENCE,
  };
}

class PublicFallbackSignal extends Error {
  constructor(reason, cause) {
    super(`Public Firestore fallback: ${reason}`);
    this.name = 'PublicFallbackSignal';
    this.reason = reason;
    this.cause = cause;
  }
}

function runPublicRead(promise, operationType, path) {
  return promise.catch((err) => {
    if (isFirestoreOfflineError(err)) {
      throw new PublicFallbackSignal('offline', err);
    }
    if (isPermissionDeniedError(err)) {
      throw new PublicFallbackSignal('permissions', err);
    }
    handleFirestoreError(err, operationType, path);
  });
}

// ============================================================================
// PUBLIC PORTFOLIO READS
// ============================================================================

export async function fetchPublicPortfolioData() {
  if (!isFirebaseConfigured || !db) {
    return getFallbackPortfolioData();
  }

  try {
    const settingsSnap = await runPublicRead(
      getDoc(doc(db, PORTFOLIO_COLLECTIONS.siteSettings, 'main')),
      OperationType.GET,
      `${PORTFOLIO_COLLECTIONS.siteSettings}/main`
    );

    const [
      profileSnap,
      skillsSnap,
      projectsSnap,
      educationSnap,
      certsSnap,
      achievementsSnap,
      codingSnap,
      experienceSnap,
    ] = await Promise.all([
      runPublicRead(
        getDoc(doc(db, PORTFOLIO_COLLECTIONS.profile, 'main')),
        OperationType.GET,
        `${PORTFOLIO_COLLECTIONS.profile}/main`
      ),
      runPublicRead(
        getDocs(
          query(
            collection(db, PORTFOLIO_COLLECTIONS.skills),
            where('isVisible', '==', true),
            limit(MAX_ITEMS)
          )
        ),
        OperationType.LIST,
        PORTFOLIO_COLLECTIONS.skills
      ),
      runPublicRead(
        getDocs(
          query(
            collection(db, PORTFOLIO_COLLECTIONS.projects),
            where('isPublished', '==', true),
            limit(MAX_ITEMS)
          )
        ),
        OperationType.LIST,
        PORTFOLIO_COLLECTIONS.projects
      ),
      runPublicRead(
        getDocs(
          query(
            collection(db, PORTFOLIO_COLLECTIONS.education),
            where('isVisible', '==', true),
            limit(MAX_ITEMS)
          )
        ),
        OperationType.LIST,
        PORTFOLIO_COLLECTIONS.education
      ),
      runPublicRead(
        getDocs(
          query(
            collection(db, PORTFOLIO_COLLECTIONS.certifications),
            where('isVisible', '==', true),
            limit(MAX_ITEMS)
          )
        ),
        OperationType.LIST,
        PORTFOLIO_COLLECTIONS.certifications
      ),
      runPublicRead(
        getDocs(
          query(
            collection(db, PORTFOLIO_COLLECTIONS.achievements),
            where('isVisible', '==', true),
            limit(MAX_ITEMS)
          )
        ),
        OperationType.LIST,
        PORTFOLIO_COLLECTIONS.achievements
      ),
      runPublicRead(
        getDocs(
          query(
            collection(db, PORTFOLIO_COLLECTIONS.codingProfiles),
            where('isVisible', '==', true),
            limit(MAX_ITEMS)
          )
        ),
        OperationType.LIST,
        PORTFOLIO_COLLECTIONS.codingProfiles
      ),
      runPublicRead(
        getDocs(
          query(
            collection(db, PORTFOLIO_COLLECTIONS.experience),
            where('isVisible', '==', true),
            limit(MAX_ITEMS)
          )
        ),
        OperationType.LIST,
        PORTFOLIO_COLLECTIONS.experience
      ),
    ]);

    const hasSeededProfile = Boolean(profileSnap && profileSnap.exists());
    const rawProfile = hasSeededProfile ? profileSnap.data() : INITIAL_PROFILE;
    const profile = {
      ...INITIAL_PROFILE,
      ...rawProfile,
      resumeUrl: rawProfile?.resumeUrl || INITIAL_PROFILE.resumeUrl,
      resumeFileName: rawProfile?.resumeFileName || INITIAL_PROFILE.resumeFileName,
      socialLinks: {
        ...INITIAL_PROFILE.socialLinks,
        ...(rawProfile?.socialLinks || {}),
      },
    };
    const siteSettings =
      settingsSnap && settingsSnap.exists() ? settingsSnap.data() : INITIAL_SITE_SETTINGS;

    const mapDocs = (snap) =>
      snap ? snap.docs.map((d) => ({ id: d.id, ...d.data() })) : [];

    const skillsList = mapDocs(skillsSnap);
    const projectsList = mapDocs(projectsSnap);
    const educationList = mapDocs(educationSnap);
    const certsList = mapDocs(certsSnap);
    const achievementsList = mapDocs(achievementsSnap);
    const codingList = mapDocs(codingSnap);
    const experienceList = mapDocs(experienceSnap);

    return {
      isSeeded: hasSeededProfile,
      profile,
      siteSettings,
      skills: sortByOrder(skillsList.length > 0 ? skillsList : INITIAL_SKILLS),
      projects: sortByOrder(projectsList.length > 0 ? projectsList : INITIAL_PROJECTS),
      education: sortByOrder(educationList.length > 0 ? educationList : INITIAL_EDUCATION),
      certifications: sortByOrder(certsList.length > 0 ? certsList : INITIAL_CERTIFICATIONS),
      achievements: sortByOrder(
        achievementsList.length > 0 ? achievementsList : INITIAL_ACHIEVEMENTS
      ),
      codingProfiles: sortByOrder(codingList.length > 0 ? codingList : INITIAL_CODING_PROFILES),
      experience: sortByOrder(experienceList.length > 0 ? experienceList : INITIAL_EXPERIENCE),
    };
  } catch (error) {
    if (error instanceof PublicFallbackSignal && error.reason === 'permissions') {
      console.warn(
        'Public Firestore portfolio rules are not yet merged in habit-tracker-8b20e. Serving fallback portfolio data.'
      );
    } else if (
      (error instanceof PublicFallbackSignal && error.reason === 'offline') ||
      isFirestoreOfflineError(error)
    ) {
      console.warn('Firestore is currently offline or unreachable. Serving fallback portfolio data.');
    } else {
      console.warn('Unable to load Firestore portfolio data; falling back to local content.', error);
    }
    return getFallbackPortfolioData();
  }
}

// ============================================================================
// PUBLIC CONTACT FORM SUBMISSION
// ============================================================================

const ALLOWED_INQUIRY_TYPES = [
  'Job Opportunity',
  'Project Collaboration',
  'General Inquiry',
  'Other',
];

export async function submitContactMessage({ fullName, email, subject, inquiryType, message }) {
  requireDb();

  const cleanName = (fullName || '').trim().slice(0, 120);
  const cleanEmail = (email || '').trim().slice(0, 150);
  const cleanSubject = (subject || '').trim().slice(0, 180);
  const cleanMessage = (message || '').trim().slice(0, 3000);
  const cleanType = ALLOWED_INQUIRY_TYPES.includes(inquiryType)
    ? inquiryType
    : 'General Inquiry';

  if (cleanName.length < 2) {
    throw new Error('Please enter your full name (at least 2 characters).');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error('Please enter a valid email address.');
  }
  if (cleanSubject.length < 2) {
    throw new Error('Please enter a subject.');
  }
  if (cleanMessage.length < 10) {
    throw new Error('Please enter a message with at least 10 characters.');
  }

  try {
    const docRef = await addDoc(collection(db, PORTFOLIO_COLLECTIONS.contactMessages), {
      fullName: cleanName,
      email: cleanEmail,
      subject: cleanSubject,
      inquiryType: cleanType,
      message: cleanMessage,
      createdAt: serverTimestamp(),
      isRead: false,
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, PORTFOLIO_COLLECTIONS.contactMessages);
  }
}

// ============================================================================
// ADMIN READS & OVERVIEW COUNTS
// ============================================================================

function handleAdminReadError(error, operationType, path) {
  if (isFirestoreOfflineError(error)) {
    console.warn(`Firestore offline during admin ${operationType} on ${path}`);
    throw new Error(
      'Cloud Firestore is currently offline or unreachable. Verify your connection and ensure the (default) Firestore database is enabled in habit-tracker-8b20e.'
    );
  }
  if (isPermissionDeniedError(error)) {
    console.warn(`Firestore permission denied during admin ${operationType} on ${path}`);
    throw new Error(
      'Firestore denied admin access. Make sure you merged /firestore.rules into your habit-tracker-8b20e Firestore Rules and signed in with an email-verified admin account.'
    );
  }
  handleFirestoreError(error, operationType, path);
}

export async function fetchAdminAllCollections() {
  requireDb();

  const fetchCollection = async (colName) => {
    try {
      const snap = await getDocs(query(collection(db, colName), limit(MAX_ITEMS)));
      return sortByOrder(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (error) {
      handleAdminReadError(error, OperationType.LIST, colName);
      return [];
    }
  };

  let profileSnap;
  let settingsSnap;
  try {
    profileSnap = await getDoc(doc(db, PORTFOLIO_COLLECTIONS.profile, 'main'));
  } catch (error) {
    handleAdminReadError(error, OperationType.GET, `${PORTFOLIO_COLLECTIONS.profile}/main`);
  }
  try {
    settingsSnap = await getDoc(doc(db, PORTFOLIO_COLLECTIONS.siteSettings, 'main'));
  } catch (error) {
    handleAdminReadError(
      error,
      OperationType.GET,
      `${PORTFOLIO_COLLECTIONS.siteSettings}/main`
    );
  }

  const [
    skills,
    projects,
    education,
    certifications,
    achievements,
    codingProfiles,
    experience,
    contactMessages,
    mediaFiles,
  ] = await Promise.all([
    fetchCollection(PORTFOLIO_COLLECTIONS.skills),
    fetchCollection(PORTFOLIO_COLLECTIONS.projects),
    fetchCollection(PORTFOLIO_COLLECTIONS.education),
    fetchCollection(PORTFOLIO_COLLECTIONS.certifications),
    fetchCollection(PORTFOLIO_COLLECTIONS.achievements),
    fetchCollection(PORTFOLIO_COLLECTIONS.codingProfiles),
    fetchCollection(PORTFOLIO_COLLECTIONS.experience),
    fetchCollection(PORTFOLIO_COLLECTIONS.contactMessages),
    fetchCollection(PORTFOLIO_COLLECTIONS.mediaFiles),
  ]);

  const sortedMessages = [...contactMessages].sort((a, b) => {
    const aMs = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
    const bMs = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
    return bMs - aMs;
  });

  const sortedMedia = [...mediaFiles].sort((a, b) => {
    const aMs = a.uploadedAt?.toMillis ? a.uploadedAt.toMillis() : 0;
    const bMs = b.uploadedAt?.toMillis ? b.uploadedAt.toMillis() : 0;
    return bMs - aMs;
  });

  return {
    isSeeded: Boolean(profileSnap?.exists()),
    profile: profileSnap?.exists() ? profileSnap.data() : INITIAL_PROFILE,
    siteSettings: settingsSnap?.exists() ? settingsSnap.data() : INITIAL_SITE_SETTINGS,
    skills,
    projects,
    education,
    certifications,
    achievements,
    codingProfiles,
    experience,
    contactMessages: sortedMessages,
    mediaFiles: sortedMedia,
  };
}

export async function fetchAdminSummaryCounts() {
  requireDb();

  try {
    const [
      projectsCount,
      skillsCount,
      certsCount,
      achievementsCount,
      messagesCount,
      unreadCount,
    ] = await Promise.all([
      getCountFromServer(collection(db, PORTFOLIO_COLLECTIONS.projects)),
      getCountFromServer(collection(db, PORTFOLIO_COLLECTIONS.skills)),
      getCountFromServer(collection(db, PORTFOLIO_COLLECTIONS.certifications)),
      getCountFromServer(collection(db, PORTFOLIO_COLLECTIONS.achievements)),
      getCountFromServer(collection(db, PORTFOLIO_COLLECTIONS.contactMessages)),
      getCountFromServer(
        query(
          collection(db, PORTFOLIO_COLLECTIONS.contactMessages),
          where('isRead', '==', false)
        )
      ),
    ]);

    return {
      totalProjects: projectsCount.data().count,
      totalSkills: skillsCount.data().count,
      totalCertifications: certsCount.data().count,
      totalAchievements: achievementsCount.data().count,
      totalMessages: messagesCount.data().count,
      unreadMessages: unreadCount.data().count,
    };
  } catch (error) {
    handleAdminReadError(error, OperationType.LIST, 'admin-counts');
  }
}

// ============================================================================
// ADMIN SEEDING (EXPLICIT USER ACTION)
// ============================================================================

export async function seedInitialPortfolioToFirestore() {
  requireDb();

  let profileSnap;
  let settingsSnap;
  let skillsSnap;
  let projectsSnap;
  let educationSnap;
  let certsSnap;
  let achievementsSnap;
  let codingSnap;

  try {
    [
      profileSnap,
      settingsSnap,
      skillsSnap,
      projectsSnap,
      educationSnap,
      certsSnap,
      achievementsSnap,
      codingSnap,
    ] = await Promise.all([
      getDoc(doc(db, PORTFOLIO_COLLECTIONS.profile, 'main')),
      getDoc(doc(db, PORTFOLIO_COLLECTIONS.siteSettings, 'main')),
      getDocs(query(collection(db, PORTFOLIO_COLLECTIONS.skills), limit(1))),
      getDocs(query(collection(db, PORTFOLIO_COLLECTIONS.projects), limit(1))),
      getDocs(query(collection(db, PORTFOLIO_COLLECTIONS.education), limit(1))),
      getDocs(query(collection(db, PORTFOLIO_COLLECTIONS.certifications), limit(1))),
      getDocs(query(collection(db, PORTFOLIO_COLLECTIONS.achievements), limit(1))),
      getDocs(query(collection(db, PORTFOLIO_COLLECTIONS.codingProfiles), limit(1))),
    ]);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'seed-initial-portfolio');
  }

  const batch = writeBatch(db);
  const now = serverTimestamp();
  let writeCount = 0;

  if (!profileSnap.exists()) {
    batch.set(doc(db, PORTFOLIO_COLLECTIONS.profile, 'main'), {
      name: INITIAL_PROFILE.name,
      role: INITIAL_PROFILE.role,
      headlineAccent: INITIAL_PROFILE.headlineAccent,
      introduction: INITIAL_PROFILE.introduction,
      email: INITIAL_PROFILE.email,
      phone: INITIAL_PROFILE.phone,
      location: INITIAL_PROFILE.location,
      profileImage: INITIAL_PROFILE.profileImage,
      resumeUrl: INITIAL_PROFILE.resumeUrl,
      resumeFileName: INITIAL_PROFILE.resumeFileName,
      professionalSummary: INITIAL_PROFILE.professionalSummary,
      university: INITIAL_PROFILE.university,
      degree: INITIAL_PROFILE.degree,
      graduationPeriod: INITIAL_PROFILE.graduationPeriod,
      cgpa: INITIAL_PROFILE.cgpa,
      socialLinks: INITIAL_PROFILE.socialLinks,
      updatedAt: now,
    });
    writeCount += 1;
  }

  if (!settingsSnap.exists()) {
    batch.set(doc(db, PORTFOLIO_COLLECTIONS.siteSettings, 'main'), {
      ...INITIAL_SITE_SETTINGS,
      updatedAt: now,
    });
    writeCount += 1;
  }

  if (skillsSnap.empty) {
    INITIAL_SKILLS.forEach((skill) => {
      const { id, ...rest } = skill;
      batch.set(doc(db, PORTFOLIO_COLLECTIONS.skills, id), { ...rest, updatedAt: now });
      writeCount += 1;
    });
  }

  if (projectsSnap.empty) {
    INITIAL_PROJECTS.forEach((proj) => {
      const { id, ...rest } = proj;
      batch.set(doc(db, PORTFOLIO_COLLECTIONS.projects, id), {
        ...rest,
        createdAt: now,
        updatedAt: now,
      });
      writeCount += 1;
    });
  }

  if (educationSnap.empty) {
    INITIAL_EDUCATION.forEach((edu) => {
      const { id, ...rest } = edu;
      batch.set(doc(db, PORTFOLIO_COLLECTIONS.education, id), { ...rest, updatedAt: now });
      writeCount += 1;
    });
  }

  if (certsSnap.empty) {
    INITIAL_CERTIFICATIONS.forEach((cert) => {
      const { id, ...rest } = cert;
      batch.set(doc(db, PORTFOLIO_COLLECTIONS.certifications, id), {
        ...rest,
        updatedAt: now,
      });
      writeCount += 1;
    });
  }

  if (achievementsSnap.empty) {
    INITIAL_ACHIEVEMENTS.forEach((ach) => {
      const { id, ...rest } = ach;
      batch.set(doc(db, PORTFOLIO_COLLECTIONS.achievements, id), { ...rest, updatedAt: now });
      writeCount += 1;
    });
  }

  if (codingSnap.empty) {
    INITIAL_CODING_PROFILES.forEach((cp) => {
      const { id, ...rest } = cp;
      batch.set(doc(db, PORTFOLIO_COLLECTIONS.codingProfiles, id), {
        ...rest,
        updatedAt: now,
      });
      writeCount += 1;
    });
  }

  if (writeCount === 0) {
    return;
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seed-initial-portfolio');
  }
}

// ============================================================================
// ADMIN CRUD OPERATIONS
// ============================================================================

export async function saveProfile(profileData) {
  requireDb();

  const payload = {
    name: (profileData.name || '').trim().slice(0, 120),
    role: (profileData.role || '').trim().slice(0, 120),
    headlineAccent: (profileData.headlineAccent || '').trim().slice(0, 80),
    introduction: (profileData.introduction || '').trim().slice(0, 600),
    email: (profileData.email || '').trim().slice(0, 150),
    phone: (profileData.phone || '').trim().slice(0, 40),
    location: (profileData.location || '').trim().slice(0, 120),
    profileImage: sanitizeUrl(profileData.profileImage),
    resumeUrl: sanitizeUrl(profileData.resumeUrl),
    resumeFileName: (profileData.resumeFileName || '').trim().slice(0, 180),
    professionalSummary: (profileData.professionalSummary || '').trim().slice(0, 2000),
    university: (profileData.university || '').trim().slice(0, 200),
    degree: (profileData.degree || '').trim().slice(0, 200),
    graduationPeriod: (profileData.graduationPeriod || '').trim().slice(0, 60),
    cgpa: (profileData.cgpa || '').trim().slice(0, 30),
    socialLinks: {
      github: sanitizeUrl(profileData.socialLinks?.github),
      linkedin: sanitizeUrl(profileData.socialLinks?.linkedin),
      leetcode: sanitizeUrl(profileData.socialLinks?.leetcode),
      geeksforgeeks: sanitizeUrl(profileData.socialLinks?.geeksforgeeks),
    },
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, PORTFOLIO_COLLECTIONS.profile, 'main'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${PORTFOLIO_COLLECTIONS.profile}/main`);
  }
}

export async function saveSiteSettings(settingsData) {
  requireDb();

  const payload = {
    websiteTitle: (settingsData.websiteTitle || '').trim().slice(0, 140),
    metaDescription: (settingsData.metaDescription || '').trim().slice(0, 320),
    defaultTheme: ['system', 'light', 'dark'].includes(settingsData.defaultTheme)
      ? settingsData.defaultTheme
      : 'system',
    sectionVisibility: {
      about: Boolean(settingsData.sectionVisibility?.about ?? true),
      skills: Boolean(settingsData.sectionVisibility?.skills ?? true),
      projects: Boolean(settingsData.sectionVisibility?.projects ?? true),
      education: Boolean(settingsData.sectionVisibility?.education ?? true),
      highlights: Boolean(settingsData.sectionVisibility?.highlights ?? true),
      contact: Boolean(settingsData.sectionVisibility?.contact ?? true),
      experience: Boolean(settingsData.sectionVisibility?.experience ?? true),
    },
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, PORTFOLIO_COLLECTIONS.siteSettings, 'main'), payload);
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.WRITE,
      `${PORTFOLIO_COLLECTIONS.siteSettings}/main`
    );
  }
}

export async function upsertSkill(skillId, skillData) {
  requireDb();

  const payload = {
    category: (skillData.category || '').trim().slice(0, 80),
    skillName: (skillData.skillName || '').trim().slice(0, 80),
    icon: (skillData.icon || 'code').trim().slice(0, 50),
    categoryOrder: Number(skillData.categoryOrder) || 1,
    displayOrder: Number(skillData.displayOrder) || 1,
    isVisible: Boolean(skillData.isVisible ?? true),
    updatedAt: serverTimestamp(),
  };

  try {
    if (skillId) {
      await setDoc(doc(db, PORTFOLIO_COLLECTIONS.skills, skillId), payload);
      return skillId;
    }
    const created = await addDoc(collection(db, PORTFOLIO_COLLECTIONS.skills), payload);
    return created.id;
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.WRITE,
      `${PORTFOLIO_COLLECTIONS.skills}/${skillId || 'new'}`
    );
  }
}

export async function deleteSkill(skillId) {
  requireDb();
  try {
    await deleteDoc(doc(db, PORTFOLIO_COLLECTIONS.skills, skillId));
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.DELETE,
      `${PORTFOLIO_COLLECTIONS.skills}/${skillId}`
    );
  }
}

export async function upsertProject(projectId, projectData) {
  requireDb();

  const cleanTitle = (projectData.title || '').trim().slice(0, 140);
  const cleanFeatures = (Array.isArray(projectData.features) ? projectData.features : [])
    .map((f) => String(f).trim().slice(0, 300))
    .filter(Boolean)
    .slice(0, 10);
  const cleanTech = (Array.isArray(projectData.technologies) ? projectData.technologies : [])
    .map((t) => String(t).trim().slice(0, 60))
    .filter(Boolean)
    .slice(0, 12);

  const basePayload = {
    title: cleanTitle,
    slug: slugify(projectData.slug || cleanTitle),
    description: (projectData.description || '').trim().slice(0, 1000),
    features: cleanFeatures,
    technologies: cleanTech,
    imageUrl: sanitizeUrl(projectData.imageUrl),
    githubUrl: sanitizeUrl(projectData.githubUrl),
    liveDemoUrl: sanitizeUrl(projectData.liveDemoUrl),
    displayOrder: Number(projectData.displayOrder) || 1,
    isPublished: Boolean(projectData.isPublished ?? true),
    updatedAt: serverTimestamp(),
  };

  try {
    if (projectId) {
      const existingSnap = await getDoc(doc(db, PORTFOLIO_COLLECTIONS.projects, projectId));
      const createdAt = existingSnap.exists()
        ? existingSnap.data().createdAt || serverTimestamp()
        : serverTimestamp();
      await setDoc(doc(db, PORTFOLIO_COLLECTIONS.projects, projectId), {
        ...basePayload,
        createdAt,
      });
      return projectId;
    }
    const created = await addDoc(collection(db, PORTFOLIO_COLLECTIONS.projects), {
      ...basePayload,
      createdAt: serverTimestamp(),
    });
    return created.id;
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.WRITE,
      `${PORTFOLIO_COLLECTIONS.projects}/${projectId || 'new'}`
    );
  }
}

export async function deleteProject(projectId) {
  requireDb();
  try {
    await deleteDoc(doc(db, PORTFOLIO_COLLECTIONS.projects, projectId));
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.DELETE,
      `${PORTFOLIO_COLLECTIONS.projects}/${projectId}`
    );
  }
}

export async function upsertEducation(eduId, eduData) {
  requireDb();

  const payload = {
    institution: (eduData.institution || '').trim().slice(0, 200),
    degree: (eduData.degree || '').trim().slice(0, 200),
    duration: (eduData.duration || '').trim().slice(0, 80),
    cgpa: (eduData.cgpa || '').trim().slice(0, 40),
    displayOrder: Number(eduData.displayOrder) || 1,
    isVisible: Boolean(eduData.isVisible ?? true),
    updatedAt: serverTimestamp(),
  };

  try {
    if (eduId) {
      await setDoc(doc(db, PORTFOLIO_COLLECTIONS.education, eduId), payload);
      return eduId;
    }
    const created = await addDoc(collection(db, PORTFOLIO_COLLECTIONS.education), payload);
    return created.id;
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.WRITE,
      `${PORTFOLIO_COLLECTIONS.education}/${eduId || 'new'}`
    );
  }
}

export async function deleteEducation(eduId) {
  requireDb();
  try {
    await deleteDoc(doc(db, PORTFOLIO_COLLECTIONS.education, eduId));
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.DELETE,
      `${PORTFOLIO_COLLECTIONS.education}/${eduId}`
    );
  }
}

export async function upsertCertification(certId, certData) {
  requireDb();

  const payload = {
    title: (certData.title || '').trim().slice(0, 160),
    organization: (certData.organization || '').trim().slice(0, 160),
    achievement: (certData.achievement || '').trim().slice(0, 120),
    score: (certData.score || '').trim().slice(0, 40),
    certificateImageUrl: sanitizeUrl(certData.certificateImageUrl),
    credentialUrl: sanitizeUrl(certData.credentialUrl),
    issueDate: (certData.issueDate || '').trim().slice(0, 60),
    displayOrder: Number(certData.displayOrder) || 1,
    isVisible: Boolean(certData.isVisible ?? true),
    updatedAt: serverTimestamp(),
  };

  try {
    if (certId) {
      await setDoc(doc(db, PORTFOLIO_COLLECTIONS.certifications, certId), payload);
      return certId;
    }
    const created = await addDoc(collection(db, PORTFOLIO_COLLECTIONS.certifications), payload);
    return created.id;
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.WRITE,
      `${PORTFOLIO_COLLECTIONS.certifications}/${certId || 'new'}`
    );
  }
}

export async function deleteCertification(certId) {
  requireDb();
  try {
    await deleteDoc(doc(db, PORTFOLIO_COLLECTIONS.certifications, certId));
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.DELETE,
      `${PORTFOLIO_COLLECTIONS.certifications}/${certId}`
    );
  }
}

export async function upsertAchievement(achId, achData) {
  requireDb();

  const payload = {
    title: (achData.title || '').trim().slice(0, 220),
    description: (achData.description || '').trim().slice(0, 500),
    category: (achData.category || '').trim().slice(0, 80),
    displayOrder: Number(achData.displayOrder) || 1,
    isVisible: Boolean(achData.isVisible ?? true),
    updatedAt: serverTimestamp(),
  };

  try {
    if (achId) {
      await setDoc(doc(db, PORTFOLIO_COLLECTIONS.achievements, achId), payload);
      return achId;
    }
    const created = await addDoc(collection(db, PORTFOLIO_COLLECTIONS.achievements), payload);
    return created.id;
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.WRITE,
      `${PORTFOLIO_COLLECTIONS.achievements}/${achId || 'new'}`
    );
  }
}

export async function deleteAchievement(achId) {
  requireDb();
  try {
    await deleteDoc(doc(db, PORTFOLIO_COLLECTIONS.achievements, achId));
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.DELETE,
      `${PORTFOLIO_COLLECTIONS.achievements}/${achId}`
    );
  }
}

export async function upsertCodingProfile(cpId, cpData) {
  requireDb();

  const cleanUrl = sanitizeUrl(cpData.profileUrl);
  if (!cleanUrl) {
    throw new Error('Please enter a valid http:// or https:// profile URL.');
  }

  const payload = {
    platform: (cpData.platform || '').trim().slice(0, 80),
    profileUrl: cleanUrl,
    problemsSolved: (cpData.problemsSolved || '').trim().slice(0, 60),
    displayOrder: Number(cpData.displayOrder) || 1,
    isVisible: Boolean(cpData.isVisible ?? true),
    updatedAt: serverTimestamp(),
  };

  try {
    if (cpId) {
      await setDoc(doc(db, PORTFOLIO_COLLECTIONS.codingProfiles, cpId), payload);
      return cpId;
    }
    const created = await addDoc(collection(db, PORTFOLIO_COLLECTIONS.codingProfiles), payload);
    return created.id;
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.WRITE,
      `${PORTFOLIO_COLLECTIONS.codingProfiles}/${cpId || 'new'}`
    );
  }
}

export async function deleteCodingProfile(cpId) {
  requireDb();
  try {
    await deleteDoc(doc(db, PORTFOLIO_COLLECTIONS.codingProfiles, cpId));
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.DELETE,
      `${PORTFOLIO_COLLECTIONS.codingProfiles}/${cpId}`
    );
  }
}

export async function upsertExperience(expId, expData) {
  requireDb();

  const payload = {
    role: (expData.role || '').trim().slice(0, 140),
    company: (expData.company || '').trim().slice(0, 140),
    duration: (expData.duration || '').trim().slice(0, 80),
    description: (expData.description || '').trim().slice(0, 1000),
    displayOrder: Number(expData.displayOrder) || 1,
    isVisible: Boolean(expData.isVisible ?? true),
    updatedAt: serverTimestamp(),
  };

  try {
    if (expId) {
      await setDoc(doc(db, PORTFOLIO_COLLECTIONS.experience, expId), payload);
      return expId;
    }
    const created = await addDoc(collection(db, PORTFOLIO_COLLECTIONS.experience), payload);
    return created.id;
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.WRITE,
      `${PORTFOLIO_COLLECTIONS.experience}/${expId || 'new'}`
    );
  }
}

export async function deleteExperience(expId) {
  requireDb();
  try {
    await deleteDoc(doc(db, PORTFOLIO_COLLECTIONS.experience, expId));
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.DELETE,
      `${PORTFOLIO_COLLECTIONS.experience}/${expId}`
    );
  }
}

export async function markContactMessageReadStatus(messageId, isRead) {
  requireDb();
  try {
    await updateDoc(doc(db, PORTFOLIO_COLLECTIONS.contactMessages, messageId), {
      isRead: Boolean(isRead),
    });
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.UPDATE,
      `${PORTFOLIO_COLLECTIONS.contactMessages}/${messageId}`
    );
  }
}

export async function deleteContactMessage(messageId) {
  requireDb();
  try {
    await deleteDoc(doc(db, PORTFOLIO_COLLECTIONS.contactMessages, messageId));
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.DELETE,
      `${PORTFOLIO_COLLECTIONS.contactMessages}/${messageId}`
    );
  }
}

export async function saveMediaFileRecord(fileMeta) {
  requireDb();
  const cleanUrl = sanitizeUrl(fileMeta.url, 1000);
  if (!cleanUrl) {
    throw new Error('A valid file URL is required.');
  }
  try {
    const created = await addDoc(collection(db, PORTFOLIO_COLLECTIONS.mediaFiles), {
      fileName: (fileMeta.fileName || 'file').trim().slice(0, 200),
      fileType: (fileMeta.fileType || '').trim().slice(0, 100),
      category: ['resume', 'profile', 'project', 'certificate', 'other'].includes(
        fileMeta.category
      )
        ? fileMeta.category
        : 'other',
      url: cleanUrl,
      storagePath: (fileMeta.storagePath || '').trim().slice(0, 400),
      sizeBytes: Number(fileMeta.sizeBytes) || 0,
      uploadedAt: serverTimestamp(),
    });
    return created.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, PORTFOLIO_COLLECTIONS.mediaFiles);
  }
}

export async function deleteMediaFileRecord(fileId) {
  requireDb();
  try {
    await deleteDoc(doc(db, PORTFOLIO_COLLECTIONS.mediaFiles, fileId));
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.DELETE,
      `${PORTFOLIO_COLLECTIONS.mediaFiles}/${fileId}`
    );
  }
}
