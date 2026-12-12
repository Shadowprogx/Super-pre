import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { preloadAllAppImages } from './utils/preloadImages';
import { scheduleIdleTask } from './utils/idleTask';
import { lazyWithRetry, prefetchSafely } from './utils/lazyRetry';
import { SplashScreen } from './components/SplashScreen';
import { LoginScreen } from './components/LoginScreen';
import { RegisterScreen } from './components/RegisterScreen';
import {
  findRegisteredAccount,
  loadRegisteredAccounts,
  persistRegisteredAccounts,
  RegisteredAccount,
} from './utils/authAccounts';
import {
  AssignmentItem,
  COURSE_EXTRAS_BY_CODE,
  CourseExtras,
  CourseQuizItem,
  CourseSectionMaterial,
  INITIAL_ASSIGNMENTS,
  INITIAL_OUTLOOK_MESSAGES,
  MenuItem,
  OutlookMessage,
  ScheduleSession,
} from './data/campusData';
import {
  CafeteriaOrder,
  CafeteriaOrderStatus,
  loadCafeteriaMenu,
  loadCafeteriaOrders,
  persistCafeteriaMenu,
  persistCafeteriaOrders,
} from './data/cafeteriaOrdersData';
import { FacultyGroupCode, GROUP_SCHEDULES } from './data/facultyGroupsData';
import {
  computeTotalScore,
  CourseScoreBreakdown,
  GpaCourseRow,
  INITIAL_GPA_COURSES,
  scoreToLetterGrade,
} from './data/gpaData';
import type { UserRole } from './data/facultyPortalData';
import { ThemeProvider } from './context/ThemeContext';
import { formatLiveSubmissionStamp } from './hooks/useLiveClock';
import { AppErrorBoundary } from './components/ui/AppErrorBoundary';
import { OfflineBanner } from './components/ui/OfflineBanner';
import { PortalSkeleton } from './components/ui/PortalSkeleton';

const loadHomeScreen = () => import('./components/HomeScreen');
const HomeScreen = lazyWithRetry(() =>
  loadHomeScreen().then((m) => ({ default: m.HomeScreen }))
);

const loadFacultyPortal = () => import('./components/faculty/FacultyPortal');
const FacultyPortal = lazyWithRetry(() =>
  loadFacultyPortal().then((m) => ({ default: m.FacultyPortal }))
);

const loadTeachingAssistantPortal = () =>
  import('./components/faculty/ta/TeachingAssistantPortal');
const TeachingAssistantPortal = lazyWithRetry(() =>
  loadTeachingAssistantPortal().then((m) => ({ default: m.TeachingAssistantPortal }))
);

const loadCafeteriaPortal = () => import('./components/cafeteria/CafeteriaPortal');
const CafeteriaPortal = lazyWithRetry(() =>
  loadCafeteriaPortal().then((m) => ({ default: m.CafeteriaPortal }))
);

const loadAdminPortal = () => import('./components/admin/AdminPortal');
const AdminPortal = lazyWithRetry(() =>
  loadAdminPortal().then((m) => ({ default: m.AdminPortal }))
);

type Screen = 'splash' | 'login' | 'register' | 'home' | 'faculty' | 'cafeteria' | 'admin';

function getInitialScreen(): Screen {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      return 'login';
    }
  }
  return 'splash';
}

export default function App() {
  const [screen, setScreen] = useState<Screen>(getInitialScreen);
  const [activeRole, setActiveRole] = useState<UserRole>('Student');
  const [registeredAccounts, setRegisteredAccounts] = useState<RegisteredAccount[]>(
    () => loadRegisteredAccounts()
  );
  const [activeRegisteredAccount, setActiveRegisteredAccount] =
    useState<RegisteredAccount | null>(null);

  useEffect(() => {
    preloadAllAppImages();

    // Warm Student, Doctor, and TA chunks safely in the background while user sees Splash/Login
    return scheduleIdleTask(
      () => {
        prefetchSafely(loadHomeScreen);
        prefetchSafely(loadFacultyPortal);
        prefetchSafely(loadTeachingAssistantPortal);
      },
      { timeout: 1000, fallbackDelay: 300 }
    );
  }, []);

  const [studentId, setStudentId] = useState('26100477');
  const [facultyId, setFacultyId] = useState('DR-101');
  const [staffId, setStaffId] = useState('CAF-01');
  const [adminId, setAdminId] = useState('ADM-01');
  const [cafeteriaMenu, setCafeteriaMenu] = useState<MenuItem[]>(() => loadCafeteriaMenu());
  const [cafeteriaOrders, setCafeteriaOrders] = useState<CafeteriaOrder[]>(() =>
    loadCafeteriaOrders()
  );
  const [schedulesByGroup, setSchedulesByGroup] = useState<
    Record<FacultyGroupCode, ScheduleSession[]>
  >(() => ({ ...GROUP_SCHEDULES }));
  const [courseExtrasByCode, setCourseExtrasByCode] = useState<Record<string, CourseExtras>>(
    () => ({ ...COURSE_EXTRAS_BY_CODE })
  );
  const [studentOutlookMessages, setStudentOutlookMessages] = useState<OutlookMessage[]>(
    INITIAL_OUTLOOK_MESSAGES
  );
  const [studentGpaCourses, setStudentGpaCourses] = useState<GpaCourseRow[]>(
    INITIAL_GPA_COURSES
  );
  const [studentAssignments, setStudentAssignments] = useState<AssignmentItem[]>(
    INITIAL_ASSIGNMENTS
  );

  const handlePlaceCafeteriaOrder = useCallback(
    (order: Omit<CafeteriaOrder, 'id' | 'status' | 'createdAt'>) => {
      const nextOrder: CafeteriaOrder = {
        ...order,
        id: `ord-${Date.now()}`,
        status: 'Pending',
        createdAt: 'Just now',
      };
      setCafeteriaOrders((prev) => {
        const next = [nextOrder, ...prev];
        persistCafeteriaOrders(next);
        return next;
      });
    },
    []
  );

  const handleUpdateCafeteriaOrderStatus = useCallback(
    (orderId: string, status: CafeteriaOrderStatus) => {
      setCafeteriaOrders((prev) => {
        const next = prev.map((o) => (o.id === orderId ? { ...o, status } : o));
        persistCafeteriaOrders(next);
        return next;
      });
    },
    []
  );

  const handleToggleMenuItemAvailability = useCallback((itemId: string) => {
    setCafeteriaMenu((prev) => {
      const next = prev.map((item) =>
        item.id === itemId ? { ...item, available: item.available === false } : item
      );
      persistCafeteriaMenu(next);
      return next;
    });
  }, []);

  const handleUpdateMenuItemPrice = useCallback((itemId: string, nextPrice: number) => {
    setCafeteriaMenu((prev) => {
      const next = prev.map((item) =>
        item.id === itemId ? { ...item, price: nextPrice } : item
      );
      persistCafeteriaMenu(next);
      return next;
    });
  }, []);

  const handleAddMenuItem = useCallback((item: Omit<MenuItem, 'id'>) => {
    const newItem: MenuItem = {
      ...item,
      id: `caf-${Date.now()}`,
    };
    setCafeteriaMenu((prev) => {
      const next = [newItem, ...prev];
      persistCafeteriaMenu(next);
      return next;
    });
  }, []);

  const handleDeleteRegisteredAccount = useCallback(
    (role: RegisteredAccount['role'], universityId: string) => {
      setRegisteredAccounts((prev) => {
        const next = prev.filter(
          (acc) => !(acc.role === role && acc.universityId === universityId)
        );
        persistRegisteredAccounts(next);
        return next;
      });
    },
    []
  );

  const handleSubmitStudentAssignment = useCallback(
    (id: string, fileInfo: { fileName: string; fileSize: string }) => {
      setStudentAssignments((prev) =>
        prev.map((a) =>
          a.id === id
            ? {
                ...a,
                status: 'Submitted',
                dueDate: formatLiveSubmissionStamp(),
                submittedFileName: fileInfo.fileName,
                submittedFileSize: fileInfo.fileSize,
              }
            : a
        )
      );
    },
    []
  );

  const handleCreateAssignment = useCallback((assignment: AssignmentItem) => {
    setStudentAssignments((prev) => [assignment, ...prev]);
  }, []);

  const handleUpdateStudentCourseGrade = useCallback(
    (courseCode: string, scores: CourseScoreBreakdown, feedback: string) => {
      setStudentGpaCourses((prev) =>
        prev.map((course) => {
          if (course.code !== courseCode) return course;
          const total = computeTotalScore(scores);
          return {
            ...course,
            scores: { ...scores },
            grade: scoreToLetterGrade(total),
            feedback: feedback || course.feedback,
          };
        })
      );
    },
    []
  );

  const studentAssignmentsRef = useRef<AssignmentItem[]>(studentAssignments);
  useEffect(() => {
    studentAssignmentsRef.current = studentAssignments;
  }, [studentAssignments]);

  const handleGradeAssignment = useCallback(
    (assignmentId: string, score: string, feedback: string) => {
      const target = studentAssignmentsRef.current.find((a) => a.id === assignmentId);
      const matchedCourseCode = target?.courseCode ?? null;

      setStudentAssignments((prev) =>
        prev.map((a) => {
          if (a.id !== assignmentId) return a;
          return {
            ...a,
            status: 'Submitted',
            score,
            feedback,
          };
        })
      );

      // Sync numeric HW score (e.g. "9/10" or "18/20") directly into Student Grades / GPA breakdown
      const ratioMatch = score.match(/(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/);
      let normalizedHw: number | null = null;
      if (ratioMatch) {
        const earned = Number.parseFloat(ratioMatch[1]);
        const maxVal = Number.parseFloat(ratioMatch[2]);
        if (!Number.isNaN(earned) && !Number.isNaN(maxVal) && maxVal > 0) {
          normalizedHw = Math.round(((earned / maxVal) * 10) * 10) / 10;
        }
      } else {
        const numericPart = Number.parseFloat(score);
        if (!Number.isNaN(numericPart)) {
          normalizedHw = numericPart;
        }
      }

      if (matchedCourseCode && normalizedHw !== null) {
        const clampedHw = Math.max(0, Math.min(10, Math.round(normalizedHw * 2) / 2));
        setStudentGpaCourses((prev) =>
          prev.map((course) => {
            if (course.code !== matchedCourseCode) return course;
            const nextScores = { ...course.scores, hw: clampedHw };
            return {
              ...course,
              scores: nextScores,
              grade: scoreToLetterGrade(computeTotalScore(nextScores)),
            };
          })
        );
      }
    },
    []
  );

  const handleAddSectionMaterial = useCallback(
    (courseCode: string, material: CourseSectionMaterial) => {
      setCourseExtrasByCode((prev) => {
        const existing = prev[courseCode];
        if (!existing) return prev;
        return {
          ...prev,
          [courseCode]: {
            ...existing,
            sections: [material, ...existing.sections],
          },
        };
      });
    },
    []
  );

  const handleDeleteSectionMaterial = useCallback(
    (courseCode: string, materialId: string) => {
      setCourseExtrasByCode((prev) => {
        const existing = prev[courseCode];
        if (!existing) return prev;
        return {
          ...prev,
          [courseCode]: {
            ...existing,
            sections: existing.sections.filter((s) => s.id !== materialId),
          },
        };
      });
    },
    []
  );

  const handleAddQuiz = useCallback((courseCode: string, quiz: CourseQuizItem) => {
    setCourseExtrasByCode((prev) => {
      const existing = prev[courseCode];
      if (!existing) return prev;
      return {
        ...prev,
        [courseCode]: {
          ...existing,
          quizzes: [quiz, ...existing.quizzes],
        },
      };
    });
  }, []);

  const handleDeleteQuiz = useCallback((courseCode: string, quizId: string) => {
    setCourseExtrasByCode((prev) => {
      const existing = prev[courseCode];
      if (!existing) return prev;
      return {
        ...prev,
        [courseCode]: {
          ...existing,
          quizzes: existing.quizzes.filter((q) => q.id !== quizId),
        },
      };
    });
  }, []);

  const handleGradeQuiz = useCallback(
    (courseCode: string, quizId: string, score: number) => {
      setCourseExtrasByCode((prev) => {
        const existing = prev[courseCode];
        if (!existing) return prev;
        return {
          ...prev,
          [courseCode]: {
            ...existing,
            quizzes: existing.quizzes.map((q) =>
              q.id === quizId ? { ...q, status: 'Completed', score } : q
            ),
          },
        };
      });

      // Also sync Quiz mark into Student GPA
      const clampedQuiz = Math.max(0, Math.min(10, Math.round(score)));
      setStudentGpaCourses((prev) =>
        prev.map((course) => {
          if (course.code !== courseCode) return course;
          const nextScores = { ...course.scores, quiz: clampedQuiz };
          return {
            ...course,
            scores: nextScores,
            grade: scoreToLetterGrade(computeTotalScore(nextScores)),
          };
        })
      );
    },
    []
  );

  const handleSyncPrimaryStudentBonus = useCallback(
    (courseCode: string, bonusPoints: number, note?: string) => {
      const clampedBonus = Math.max(0, Math.min(5, Math.round(bonusPoints * 2) / 2));
      setStudentGpaCourses((prev) =>
        prev.map((course) => {
          if (course.code !== courseCode) return course;
          const nextScores = { ...course.scores, bonus: clampedBonus };
          return {
            ...course,
            scores: nextScores,
            grade: scoreToLetterGrade(computeTotalScore(nextScores)),
            feedback: note ? note : course.feedback,
          };
        })
      );
    },
    []
  );

  const handleSyncPrimaryStudentAttendance = useCallback(
    (
      courseCode: string,
      group: FacultyGroupCode,
      status: 'Present' | 'Absent',
      sessionTitle?: string,
      sessionType: 'Lecture' | 'Section' = 'Section'
    ) => {
      // 1. Update Student's Schedule session status for that course's matching session type
      setSchedulesByGroup((prev) => ({
        ...prev,
        [group]: (prev[group] || []).map((s) => {
          if (s.code !== courseCode) return s;
          const isMatch =
            sessionType === 'Lecture'
              ? s.type === 'Lecture'
              : s.type === 'Lab' || s.type === 'Tutorial' || s.type === 'Practical';
          if (!isMatch) return s;
          return {
            ...s,
            attended: status === 'Present',
            attendanceStatus: status === 'Present' ? 'attended' : 'absent',
          };
        }),
      }));

      // 2. Append live entry to Student's Course Attendance Log inside Courses -> Attendance
      const todayStamp = new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
      });
      setCourseExtrasByCode((prev) => {
        const existing = prev[courseCode];
        if (!existing) return prev;
        return {
          ...prev,
          [courseCode]: {
            ...existing,
            attendanceLog: [
              {
                id: `att-live-${Date.now()}`,
                sessionTitle:
                  sessionTitle || `${sessionType} Check-in (Group ${group})`,
                type: sessionType,
                date: todayStamp,
                status,
              },
              ...existing.attendanceLog,
            ],
          },
        };
      });
    },
    []
  );

  const handleSendStudentMessage = useCallback(
    (msg: Omit<OutlookMessage, 'id' | 'time' | 'unread'>) => {
      const newMail: OutlookMessage = {
        ...msg,
        id: `faculty-msg-${Date.now()}`,
        time: 'Just now',
        unread: true,
      };
      setStudentOutlookMessages((prev) => [newMail, ...prev]);
    },
    []
  );

  const handleMarkStudentMailRead = useCallback((id: string) => {
    setStudentOutlookMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, unread: false } : m))
    );
  }, []);

  const handleMarkAllStudentMailRead = useCallback(() => {
    setStudentOutlookMessages((prev) => prev.map((m) => ({ ...m, unread: false })));
  }, []);

  const handleSplashComplete = useCallback(() => {
    setScreen((current) => (current === 'splash' ? 'login' : current));
  }, []);

  const handleLogin = useCallback(
    (payload?: { universityId?: string; role?: UserRole }) => {
      const nextRole: UserRole = payload?.role || 'Student';
      const enteredId =
        payload?.universityId ||
        (nextRole === 'Doctor'
          ? 'DR-101'
          : nextRole === 'Teaching Assistant'
            ? 'TA-201'
            : nextRole === 'Cafeteria'
              ? 'CAF-01'
              : nextRole === 'Admin'
                ? 'ADM-01'
                : '26100477');

      const matchedAccount = findRegisteredAccount(
        registeredAccounts,
        nextRole,
        enteredId
      );
      setActiveRegisteredAccount(matchedAccount ?? null);
      setActiveRole(nextRole);

      if (nextRole === 'Doctor' || nextRole === 'Teaching Assistant') {
        setFacultyId(enteredId);
        setScreen('faculty');
      } else if (nextRole === 'Cafeteria') {
        setStaffId(enteredId);
        setScreen('cafeteria');
      } else if (nextRole === 'Admin') {
        setAdminId(enteredId);
        setScreen('admin');
      } else {
        setStudentId(enteredId);
        setScreen('home');
      }
    },
    [registeredAccounts]
  );

  const handleRegisterAccount = useCallback((account: RegisteredAccount) => {
    setRegisteredAccounts((prev) => {
      const next = [account, ...prev];
      persistRegisteredAccounts(next);
      return next;
    });
    setActiveRegisteredAccount(account);
    setActiveRole(account.role);

    if (account.role === 'Doctor' || account.role === 'Teaching Assistant') {
      setFacultyId(account.universityId);
      setScreen('faculty');
    } else if (account.role === 'Cafeteria') {
      setStaffId(account.universityId);
      setScreen('cafeteria');
    } else if (account.role === 'Admin') {
      setAdminId(account.universityId);
      setScreen('admin');
    } else {
      setStudentId(account.universityId);
      setScreen('home');
    }
  }, []);

  const handleOpenRegister = useCallback(() => {
    setScreen('register');
  }, []);

  const handleBackToLogin = useCallback(() => {
    setScreen('login');
  }, []);

  const handleSignOut = useCallback(() => {
    setActiveRegisteredAccount(null);
    setScreen('login');
  }, []);

  return (
    <ThemeProvider>
      <div className="min-h-screen min-h-dvh w-full bg-[#0B0F1E] flex justify-center">
        <div
          className="w-full max-w-[430px] min-h-screen min-h-dvh relative shadow-[0_0_50px_rgba(0,0,0,0.55)] overflow-x-hidden"
          style={{
            backgroundColor:
              screen === 'home' ||
              screen === 'faculty' ||
              screen === 'cafeteria' ||
              screen === 'admin'
                ? 'var(--bg-primary-solid)'
                : '#0E1B54',
          }}
        >
          <OfflineBanner />
          {screen === 'splash' && <SplashScreen onComplete={handleSplashComplete} />}
          {screen === 'login' && (
            <div className="uec-page-soft w-full min-h-screen min-h-dvh">
              <LoginScreen
                registeredAccounts={registeredAccounts}
                onLogin={handleLogin}
                onOpenRegister={handleOpenRegister}
              />
            </div>
          )}
          {screen === 'register' && (
            <div className="uec-page-forward w-full min-h-screen min-h-dvh">
              <RegisterScreen
                existingAccounts={registeredAccounts}
                onRegister={handleRegisterAccount}
                onBackToLogin={handleBackToLogin}
              />
            </div>
          )}
          {screen === 'home' && (
            <div className="w-full min-h-screen min-h-dvh">
              <AppErrorBoundary onReset={handleSignOut}>
                <Suspense fallback={<PortalSkeleton variant="hero" />}>
                  <HomeScreen
                    studentId={studentId}
                    role="Student"
                    registeredAccount={activeRegisteredAccount}
                    schedulesByGroup={schedulesByGroup}
                    onUpdateSchedulesByGroup={setSchedulesByGroup}
                    courseExtrasByCode={courseExtrasByCode}
                    outlookMessages={studentOutlookMessages}
                    onMarkMailRead={handleMarkStudentMailRead}
                    onMarkAllMailRead={handleMarkAllStudentMailRead}
                    gpaCourses={studentGpaCourses}
                    assignments={studentAssignments.filter(
                      (a) => !a.targetGroups || a.targetGroups.length === 0 || a.targetGroups.includes('C2')
                    )}
                    onSubmitAssignment={handleSubmitStudentAssignment}
                    cafeteriaMenu={cafeteriaMenu}
                    onPlaceCafeteriaOrder={handlePlaceCafeteriaOrder}
                    onSignOut={handleSignOut}
                  />
                </Suspense>
              </AppErrorBoundary>
            </div>
          )}
          {screen === 'faculty' && activeRole === 'Doctor' && (
            <div className="w-full min-h-screen min-h-dvh">
              <AppErrorBoundary onReset={handleSignOut}>
                <Suspense fallback={<PortalSkeleton variant="hero" />}>
                  <FacultyPortal
                    role="Doctor"
                    facultyId={facultyId}
                    registeredAccount={activeRegisteredAccount}
                    schedulesByGroup={schedulesByGroup}
                    courseExtrasByCode={courseExtrasByCode}
                    studentGpaCourses={studentGpaCourses}
                    onUpdateStudentCourseGrade={handleUpdateStudentCourseGrade}
                    studentAssignments={studentAssignments}
                    onGradeAssignment={handleGradeAssignment}
                    onAddQuiz={handleAddQuiz}
                    onDeleteQuiz={handleDeleteQuiz}
                    onGradeQuiz={handleGradeQuiz}
                    onSyncPrimaryStudentAttendance={handleSyncPrimaryStudentAttendance}
                    onSyncPrimaryStudentBonus={handleSyncPrimaryStudentBonus}
                    studentOutlookMessages={studentOutlookMessages}
                    onSendStudentMessage={handleSendStudentMessage}
                    onSignOut={handleSignOut}
                  />
                </Suspense>
              </AppErrorBoundary>
            </div>
          )}
          {screen === 'faculty' && activeRole === 'Teaching Assistant' && (
            <div className="w-full min-h-screen min-h-dvh">
              <AppErrorBoundary onReset={handleSignOut}>
                <Suspense fallback={<PortalSkeleton variant="hero" />}>
                  <TeachingAssistantPortal
                    facultyId={facultyId}
                    registeredAccount={activeRegisteredAccount}
                    schedulesByGroup={schedulesByGroup}
                    courseExtrasByCode={courseExtrasByCode}
                    studentGpaCourses={studentGpaCourses}
                    onUpdateStudentCourseGrade={handleUpdateStudentCourseGrade}
                    studentAssignments={studentAssignments}
                    onCreateAssignment={handleCreateAssignment}
                    onGradeAssignment={handleGradeAssignment}
                    onAddSectionMaterial={handleAddSectionMaterial}
                    onDeleteSectionMaterial={handleDeleteSectionMaterial}
                    onAddQuiz={handleAddQuiz}
                    onDeleteQuiz={handleDeleteQuiz}
                    onGradeQuiz={handleGradeQuiz}
                    onSyncPrimaryStudentAttendance={handleSyncPrimaryStudentAttendance}
                    onSyncPrimaryStudentBonus={handleSyncPrimaryStudentBonus}
                    studentOutlookMessages={studentOutlookMessages}
                    onSendStudentMessage={handleSendStudentMessage}
                    onSignOut={handleSignOut}
                  />
                </Suspense>
              </AppErrorBoundary>
            </div>
          )}
          {screen === 'cafeteria' && (
            <div className="w-full min-h-screen min-h-dvh">
              <AppErrorBoundary onReset={handleSignOut}>
                <Suspense fallback={<PortalSkeleton variant="hero" />}>
                  <CafeteriaPortal
                    staffId={staffId}
                    registeredAccount={activeRegisteredAccount}
                    menuItems={cafeteriaMenu}
                    orders={cafeteriaOrders}
                    onUpdateOrderStatus={handleUpdateCafeteriaOrderStatus}
                    onToggleMenuItemAvailability={handleToggleMenuItemAvailability}
                    onUpdateMenuItemPrice={handleUpdateMenuItemPrice}
                    onAddMenuItem={handleAddMenuItem}
                    onSignOut={handleSignOut}
                  />
                </Suspense>
              </AppErrorBoundary>
            </div>
          )}
          {screen === 'admin' && (
            <div className="w-full min-h-screen min-h-dvh">
              <AppErrorBoundary onReset={handleSignOut}>
                <Suspense fallback={<PortalSkeleton variant="hero" />}>
                  <AdminPortal
                    adminId={adminId}
                    registeredAccount={activeRegisteredAccount}
                    registeredAccounts={registeredAccounts}
                    onDeleteRegisteredAccount={handleDeleteRegisteredAccount}
                    cafeteriaMenu={cafeteriaMenu}
                    cafeteriaOrders={cafeteriaOrders}
                    studentOutlookMessages={studentOutlookMessages}
                    onSendStudentMessage={handleSendStudentMessage}
                    onSignOut={handleSignOut}
                  />
                </Suspense>
              </AppErrorBoundary>
            </div>
          )}
        </div>
      </div>
    </ThemeProvider>
  );
}
