
import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User, Course, Event, HostelAnnouncement, ClassroomTopic, StudentFeedback, StatusType, Meeting, AnonymousQuestion, PlatformNotification, UserRole, Enrollment, OfficeHourSlot, Announcement
} from './types';
import { auth, db } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, query, where, getDocs, addDoc, serverTimestamp, doc, getDoc, onSnapshot, deleteDoc, updateDoc } from 'firebase/firestore';

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'info' | 'error';
  targetRole?: UserRole;
}

interface AppContextType {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  updateCurrentUser: (updates: Partial<User>) => void;
  updateUserName: (name: string) => Promise<void>;
  toggleReminder: (courseId: string) => void;
  currentRoute: string;
  setCurrentRoute: (route: string) => void;
  isCalendarOpen: boolean;
  setIsCalendarOpen: (open: boolean) => void;
  announcementTab: 'Courses' | 'Hostels' | 'Events';
  setAnnouncementTab: (tab: 'Courses' | 'Hostels' | 'Events') => void;
  courses: Course[];
  addCourse: (course: Omit<Course, 'id'>) => Promise<void>;
  events: Event[];
  addEvent: (event: Omit<Event, 'id'>) => Promise<void>;
  removeEvent: (eventId: string) => Promise<void>;
  enrollments: Enrollment[];
  addEnrollment: (enrollment: Omit<Enrollment, 'id' | 'timestamp'>) => Promise<void>;
  hostelAnnouncements: HostelAnnouncement[];
  addHostelAnnouncement: (ann: HostelAnnouncement) => void;
  announcements: Announcement[];
  topics: ClassroomTopic[];
  updateTopic: (topic: ClassroomTopic) => void;
  feedbacks: StudentFeedback[];
  submitFeedback: (fb: Omit<StudentFeedback, 'studentId' | 'timestamp' | 'id'>) => Promise<void>;
  questions: AnonymousQuestion[];
  addQuestion: (q: AnonymousQuestion) => void;
  toggleQuestionPriority: (id: string) => void;
  meetings: Meeting[];
  addMeeting: (meeting: Meeting) => void;
  officeHourSlots: OfficeHourSlot[];
  approveOfficeHour: (id: string) => void;
  notifications: PlatformNotification[];
  addNotification: (notif: Omit<PlatformNotification, 'id' | 'timestamp' | 'read'>) => Promise<void>;
  markNotificationsRead: () => void;
  toasts: Toast[];
  notify: (message: string, type?: 'success' | 'info' | 'error', targetRole?: UserRole) => void;
  removeToast: (id: string) => void;
  logout: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentRoute, setCurrentRoute] = useState('Home');
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [announcementTab, setAnnouncementTab] = useState<'Courses' | 'Hostels' | 'Events'>('Courses');
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [notifications, setNotifications] = useState<PlatformNotification[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [hostelAnnouncements, setHostelAnnouncements] = useState<HostelAnnouncement[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [topics, setTopics] = useState<ClassroomTopic[]>([]);
  const [feedbacks, setFeedbacks] = useState<StudentFeedback[]>([]);
  const [questions, setQuestions] = useState<AnonymousQuestion[]>([]);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [officeHourSlots, setOfficeHourSlots] = useState<OfficeHourSlot[]>([]);

  const fetchStudentFeedbacks = async (userId: string) => {
    try {
      const q = query(collection(db, "feedback"), where("studentId", "==", userId));
      const querySnapshot = await getDocs(q);
      const userFeedbacks = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as StudentFeedback));
      setFeedbacks(userFeedbacks);
    } catch (error) {
      console.error("Error fetching student feedbacks:", error);
      notify('Failed to load your feedback.', 'error');
    }
  };

  const fetchAllFeedbacks = async () => {
    try {
      const feedbackCollectionRef = collection(db, "feedback");
      const querySnapshot = await getDocs(feedbackCollectionRef);
      const allFeedbacks = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as StudentFeedback));
      setFeedbacks(allFeedbacks);
    } catch (error) {
      console.error("Error fetching all feedbacks:", error);
      notify('Failed to load student feedback.', 'error');
    }
  };

  useEffect(() => {
    if (currentUser?.role === UserRole.ADMIN) {
      const enrollmentsQuery = query(collection(db, "enrollments"));
      const unsubscribe = onSnapshot(enrollmentsQuery, (snapshot) => {
        const enrollmentsList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Enrollment));
        setEnrollments(enrollmentsList);
      });
      return () => unsubscribe();
    }
  }, [currentUser]);

  useEffect(() => {
    const notificationsQuery = query(collection(db, "notifications"));
    const unsubscribe = onSnapshot(notificationsQuery, (snapshot) => {
      const notificationsList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as PlatformNotification));
      setNotifications(notificationsList);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const coursesQuery = query(collection(db, "courses"));
    const unsubscribe = onSnapshot(coursesQuery, (snapshot) => {
      const coursesList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Course));
      setCourses(coursesList);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const eventsQuery = query(collection(db, "events"));
    const unsubscribe = onSnapshot(eventsQuery, (snapshot) => {
      const eventsList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Event));
      if (currentUser?.role === UserRole.STUDENT) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const upcomingEvents = eventsList.filter(event => {
            try {
                const eventDate = new Date(event.date);
                return eventDate >= today;
            } catch(e) {
                return true;
            }
        });
        setEvents(upcomingEvents);
      } else {
        setEvents(eventsList);
      }
    });
    return () => unsubscribe();
  }, [currentUser]);

  useEffect(() => {
    const announcementsQuery = query(collection(db, "announcements"));
    const unsubscribe = onSnapshot(announcementsQuery, (snapshot) => {
      const announcementsList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Announcement));
      setAnnouncements(announcementsList);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const topicsQuery = query(collection(db, "topics"));
    const unsubscribe = onSnapshot(topicsQuery, (snapshot) => {
      const topicsList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ClassroomTopic));
      setTopics(topicsList);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const userDocRef = doc(db, "users", user.uid);
        const userDoc = await getDoc(userDocRef);

        if (userDoc.exists()) {
          const userData = userDoc.data();
          const normalizedUser: User = {
            id: user.uid,
            name: userData.name || user.displayName || 'Anonymous',
            email: userData.email || user.email || 'anonymous@example.com',
            role: userData.role || UserRole.STUDENT,
            profilePicture: userData.profilePicture || user.photoURL,
            subscriptions: userData.subscriptions || [],
            reminders: userData.reminders || [],
          };
          setCurrentUser(normalizedUser);

          if (normalizedUser.role === UserRole.EDUCATOR) {
            fetchAllFeedbacks();
          } else if (normalizedUser.role === UserRole.STUDENT) {
            fetchStudentFeedbacks(user.uid);
          }
        } else {
          setCurrentUser(null);
        }
      } else {
        setCurrentUser(null);
        setFeedbacks([]);
        setEnrollments([]);
        setNotifications([]);
      }
    });

    return () => unsubscribe();
  }, []);

  const logout = () => {
    auth.signOut();
  };

  const notify = (message: string, type: 'success' | 'info' | 'error' = 'success', targetRole?: UserRole) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id, message, type, targetRole }]);
    setTimeout(() => removeToast(id), 5000);
  };

  const removeToast = (id: string) => setToasts(prev => prev.filter(t => t.id !== id));

  const addNotification = async (notif: Omit<PlatformNotification, 'id' | 'timestamp' | 'read'>) => {
    try {
      await addDoc(collection(db, "notifications"), {
        ...notif,
        timestamp: serverTimestamp(),
        read: false,
      });
    } catch (error) {
      console.error("Error adding notification: ", error);
      notify('Failed to add notification.', 'error');
    }
  };

  const markNotificationsRead = () => setNotifications(prev => prev.map(n => ({ ...n, read: true })));

  const updateCurrentUser = (updates: Partial<User>) => setCurrentUser(prev => prev ? { ...prev, ...updates } : null);

  const updateUserName = async (name: string) => {
    if (!currentUser) return;
    try {
      const userDocRef = doc(db, "users", currentUser.id);
      await updateDoc(userDocRef, { name });
      updateCurrentUser({ name });
      notify("Profile name updated successfully!", "success");
    } catch (error) {
      console.error("Error updating user name:", error);
      notify("Failed to update profile name.", "error");
    }
  };

  const toggleReminder = async (courseId: string) => {
    if (!currentUser) return;
    const currentReminders = currentUser.reminders || [];
    const isReminderSet = currentReminders.includes(courseId);
    const updatedReminders = isReminderSet
      ? currentReminders.filter(id => id !== courseId)
      : [...currentReminders, courseId];

    updateCurrentUser({ reminders: updatedReminders });

    try {
      const userDocRef = doc(db, "users", currentUser.id);
      await updateDoc(userDocRef, { reminders: updatedReminders });
      notify(isReminderSet ? "Reminder removed" : "Reminder set!", "success");
    } catch (error) {
      console.error("Error updating reminders:", error);
      // Revert local state if DB update fails
      updateCurrentUser({ reminders: currentReminders });
    }
  };

  const addCourse = async (course: Omit<Course, 'id'>) => {
    try {
      const docRef = await addDoc(collection(db, "courses"), course);
      notify('Course successfully added!', 'success');
      addNotification({ 
        title: 'New Course', 
        message: `Catalog updated: ${course.name}`,
        type: 'info',
        targetRole: UserRole.STUDENT 
      });
    } catch (error) {
      console.error("Error adding course: ", error);
      notify('Failed to add course.', 'error');
    }
  };

  const addEvent = async (event: Omit<Event, 'id'>) => {
    try {
      const docRef = await addDoc(collection(db, "events"), event);
      notify('Event successfully added!', 'success');
      addNotification({ 
        title: 'New Campus Event', 
        message: `${event.name} on ${event.date}`,
        type: 'info',
        targetRole: UserRole.STUDENT 
      });
      addNotification({ 
        title: 'New Campus Event', 
        message: `${event.name} on ${event.date}`,
        type: 'info',
        targetRole: UserRole.EDUCATOR 
      });
    } catch (error) {
      console.error("Error adding event: ", error);
      notify('Failed to add event.', 'error');
    }
  };
  
  const removeEvent = async (eventId: string) => {
    try {
      await deleteDoc(doc(db, "events", eventId));
      notify('Event successfully removed.', 'success');
    } catch (error) {
      console.error("Error removing event: ", error);
      notify('Failed to remove event.', 'error');
    }
  };

  const addEnrollment = async (e: Omit<Enrollment, 'id' | 'timestamp'>) => {
    try {
      const newEnrollment: Omit<Enrollment, 'id'> = {
        ...e,
        timestamp: new Date().toISOString(),
      };
      await addDoc(collection(db, "enrollments"), newEnrollment);

      addNotification({
        title: 'Action Required: Enrollment Logged',
        message: `Student ${e.studentName} (${e.studentEmail}) has registered for the ${e.type}: ${e.itemName}. Check catalog availability.`,
        type: 'success',
        targetRole: UserRole.ADMIN
      });

      notify('Successfully registered for the event!', 'success');

    } catch (error) {
      console.error("Error adding enrollment: ", error);
      notify('Failed to register for the event.', 'error');
    }
  };

  const addHostelAnnouncement = (ann: HostelAnnouncement) => {
    setHostelAnnouncements(prev => [ann, ...prev]);
    addNotification({ title: 'Bulletin Posted', message: `New update for ${ann.type} residence.`, type: 'success', targetRole: UserRole.ADMIN });
    addNotification({ title: 'Hostel Update', message: `A new announcement for ${ann.type} residents has been posted.`, type: 'info', targetRole: UserRole.STUDENT });
  };

  const updateTopic = (topic: ClassroomTopic) => {
    setTopics(prev => {
      const idx = prev.findIndex(t => t.id === topic.id);
      if (idx > -1) {
        const next = [...prev];
        next[idx] = topic;
        return next;
      }
      return [...prev, topic];
    });
    addNotification({ title: 'Curriculum Update', message: `New topic for ${topic.subject}: ${topic.topicName}`, type: 'info', targetRole: UserRole.STUDENT });
  };

  const submitFeedback = async (fb: Omit<StudentFeedback, 'studentId' | 'timestamp' | 'id'>) => {
    if (!currentUser) {
      notify('You must be logged in to submit feedback.', 'error');
      return;
    }
    try {
      const feedbackCollection = collection(db, 'feedback');
      const newFeedback = {
        ...fb,
        studentId: currentUser.id,
        timestamp: serverTimestamp()
      };
      const docRef = await addDoc(feedbackCollection, newFeedback);
      
      if(currentUser.role === UserRole.STUDENT) {
        setFeedbacks(prev => [...prev, { ...newFeedback, id: docRef.id, timestamp: new Date().toISOString() }]);
      }

      addNotification({ title: 'Student Review', message: `Sentiment for ${fb.subject}: ${fb.status}`, type: 'warning', targetRole: UserRole.EDUCATOR });
      notify('Feedback submitted successfully!', 'success');
    } catch (error) {
      console.error("Error submitting feedback:", error);
      notify('Failed to submit feedback.', 'error');
    }
  };

  const addQuestion = (q: AnonymousQuestion) => {
    setQuestions(prev => [q, ...prev]);
    addNotification({ title: 'Anonymous Query', message: `Query on ${q.subject}`, type: 'info', targetRole: UserRole.EDUCATOR });
  };

  const toggleQuestionPriority = (id: string) => {
    setQuestions(prev => prev.map(q => q.id === id ? { ...q, priority: q.priority === 'high' ? 'normal' : 'high' } : q));
  };

  const addMeeting = (meeting: Meeting) => {
    setMeetings(prev => [meeting, ...prev]);
    addNotification({ title: 'Meeting Scheduled', message: `${meeting.title} on ${meeting.date}`, type: 'meeting', targetRole: meeting.type === 'Student' ? UserRole.STUDENT : UserRole.EDUCATOR });
  };

  const approveOfficeHour = (id: string) => {
    const slotToApprove = officeHourSlots.find(s => s.id === id);
    if (!slotToApprove) return;

    setOfficeHourSlots(prev => prev.map(s => s.id === id ? { ...s, status: 'booked' } : s));

    if (slotToApprove.studentName) {
      const randomCode = Math.random().toString(36).substring(2, 11);
      const meetLink = `https://meet.google.com/${randomCode.slice(0, 3)}-${randomCode.slice(3, 6)}-${randomCode.slice(6, 9)}`;

      addMeeting({
        id: Math.random().toString(36).substring(2, 9),
        title: `Mentorship: ${slotToApprove.studentName}`,
        date: '2026-01-10',
        time: slotToApprove.time.split(' - ')[0],
        type: 'Student',
        link: meetLink
      });

      addNotification({
        title: 'Mentorship Confirmed',
        message: `Prof. approved your session for ${slotToApprove.time}.`,
        type: 'meeting',
        targetRole: UserRole.STUDENT
      });

      notify(`Session Scheduled: Slot approved for ${slotToApprove.time}!`, 'info', UserRole.STUDENT);
      notify(`Slot ${slotToApprove.time} confirmed.`, 'success');
    }
  };

  return (
    <AppContext.Provider value={{
      currentUser, setCurrentUser, updateCurrentUser, updateUserName, toggleReminder,
      currentRoute, setCurrentRoute,
      isCalendarOpen, setIsCalendarOpen,
      announcementTab, setAnnouncementTab,
      courses, addCourse,
      events, addEvent, removeEvent,
      enrollments, addEnrollment,
      hostelAnnouncements, addHostelAnnouncement,
      announcements,
      topics, updateTopic,
      feedbacks, submitFeedback,
      questions, addQuestion, toggleQuestionPriority,
      meetings, addMeeting,
      officeHourSlots, approveOfficeHour,
      notifications, addNotification, markNotificationsRead,
      toasts, notify, removeToast,
      logout
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
