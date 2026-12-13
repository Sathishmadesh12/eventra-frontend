import * as Yup from 'yup';
import dayjs from 'dayjs';

const password = Yup.string()
  .min(8, 'Use at least 8 characters')
  .max(64, 'Use at most 64 characters')
  .matches(/[A-Z]/, 'Add at least one uppercase letter')
  .matches(/[a-z]/, 'Add at least one lowercase letter')
  .matches(/[0-9]/, 'Add at least one number');

const email = Yup.string().trim().email('Enter a valid email address').required('Email is required');
const phone = Yup.string().trim().matches(/^[6-9]\d{9}$/, { message: 'Enter a valid 10 digit mobile number', excludeEmptyString: true });

export const loginSchema = Yup.object({
  email,
  password: Yup.string().required('Password is required'),
});

export const registerSchema = Yup.object({
  name: Yup.string().trim().min(3, 'Name must be at least 3 characters').max(120).required('Full name is required'),
  email,
  rollNumber: Yup.string().trim().matches(/^[A-Za-z0-9]{5,15}$/, 'Roll number should be 5 to 15 letters or digits').required('Roll number is required'),
  departmentId: Yup.number().typeError('Select your department').required('Select your department'),
  year: Yup.number().typeError('Select your year').min(1).max(5).required('Select your year'),
  phone,
  password: password.required('Password is required'),
  confirmPassword: Yup.string().oneOf([Yup.ref('password')], 'Passwords do not match').required('Confirm your password'),
  terms: Yup.boolean().oneOf([true], 'You must accept the code of conduct'),
});

export const forgotSchema = Yup.object({ email });

export const resetSchema = Yup.object({
  password: password.required('Password is required'),
  confirmPassword: Yup.string().oneOf([Yup.ref('password')], 'Passwords do not match').required('Confirm your password'),
});

export const profileSchema = Yup.object({
  name: Yup.string().trim().min(3, 'Name must be at least 3 characters').max(120).required('Name is required'),
  phone,
  bio: Yup.string().max(300, 'Keep your bio under 300 characters'),
  year: Yup.number().nullable().min(1).max(5),
});

export const changePasswordSchema = Yup.object({
  currentPassword: Yup.string().required('Enter your current password'),
  newPassword: password
    .notOneOf([Yup.ref('currentPassword')], 'New password must be different from the current one')
    .required('Enter a new password'),
  confirmPassword: Yup.string().oneOf([Yup.ref('newPassword')], 'Passwords do not match').required('Confirm the new password'),
});

export const eventSchema = (isEdit = false) =>
  Yup.object({
    title: Yup.string().trim().min(5, 'Title must be at least 5 characters').max(160).required('Title is required'),
    summary: Yup.string().trim().min(20, 'Summary must be at least 20 characters').max(280, 'Keep the summary under 280 characters').required('Summary is required'),
    description: Yup.string().trim().min(50, 'Description must be at least 50 characters').required('Description is required'),
    categoryId: Yup.number().typeError('Select a category').required('Select a category'),
    venueId: Yup.number().typeError('Select a venue').required('Select a venue'),
    departmentId: Yup.number().nullable(),
    startAt: Yup.string()
      .required('Start date and time are required')
      .test('future', 'Start time must be in the future', (v) => isEdit || !v || dayjs(v).isAfter(dayjs())),
    endAt: Yup.string()
      .required('End date and time are required')
      .test('after', 'End time must be after the start time', function check(v) {
        const { startAt } = this.parent;
        return !v || !startAt || dayjs(v).isAfter(dayjs(startAt));
      }),
    registrationDeadline: Yup.string()
      .nullable()
      .test('before', 'Deadline must be before the event starts', function check(v) {
        const { startAt } = this.parent;
        return !v || !startAt || !dayjs(v).isAfter(dayjs(startAt));
      }),
    capacity: Yup.number().typeError('Capacity must be a number').integer('Use a whole number').min(1, 'At least 1 seat').max(10000).required('Capacity is required'),
    tags: Yup.array().of(Yup.string().max(30)).max(8, 'Use at most 8 tags'),
  });

export const cancelEventSchema = Yup.object({
  reason: Yup.string().trim().min(10, 'Give attendees a reason of at least 10 characters').max(300).required('A reason is required'),
});

export const feedbackSchema = Yup.object({
  rating: Yup.number().min(1, 'Select a rating').max(5).required('Select a rating'),
  comment: Yup.string().max(1000, 'Keep it under 1000 characters'),
});

export const announcementSchema = Yup.object({
  title: Yup.string().trim().min(5, 'Title must be at least 5 characters').max(160).required('Title is required'),
  message: Yup.string().trim().min(20, 'Message must be at least 20 characters').max(5000).required('Message is required'),
  audience: Yup.string().oneOf(['all', 'students', 'organizers', 'department']).required(),
  departmentId: Yup.number().when('audience', {
    is: 'department',
    then: (s) => s.typeError('Select a department').required('Select a department'),
    otherwise: (s) => s.nullable().notRequired(),
  }),
  priority: Yup.string().oneOf(['normal', 'important', 'urgent']).required(),
  sendEmail: Yup.boolean(),
});

export const categorySchema = Yup.object({
  name: Yup.string().trim().min(2).max(80).required('Name is required'),
  color: Yup.string().matches(/^#[0-9A-Fa-f]{6}$/, 'Use a hex color such as #2547D0').required('Color is required'),
  description: Yup.string().max(255),
});

export const venueSchema = Yup.object({
  name: Yup.string().trim().min(2).max(120).required('Name is required'),
  building: Yup.string().max(120),
  capacity: Yup.number().typeError('Capacity must be a number').integer().min(1).max(20000).required('Capacity is required'),
  imageUrl: Yup.string().max(255),
  facilitiesText: Yup.string().max(400),
});

export const departmentSchema = Yup.object({
  name: Yup.string().trim().min(2).max(120).required('Name is required'),
  code: Yup.string().trim().matches(/^[A-Za-z]{2,12}$/, 'Use 2 to 12 letters').required('Code is required'),
  hodName: Yup.string().max(120),
});

export const createUserSchema = Yup.object({
  name: Yup.string().trim().min(3).max(120).required('Name is required'),
  email,
  role: Yup.string().oneOf(['admin', 'organizer', 'student']).required(),
  departmentId: Yup.number().nullable(),
  phone,
  password: password.required('Set a temporary password'),
});

export const checkInSchema = Yup.object({
  ticketCode: Yup.string().trim().matches(/^EVT-[A-Z0-9]{4}-[A-Z0-9]{4}$/i, 'Format: EVT-XXXX-XXXX').required('Enter a ticket code'),
});
