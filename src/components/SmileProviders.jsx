import { useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { getBranchWhatsAppNumber } from '../data/branchWhatsAppNumbers.js';

const jobRoles = [
  { title: 'Hair Stylist', description: 'Create confident looks through cuts, styling, treatments, and personalized hair care.' },
  { title: 'Beautician', description: 'Deliver polished skin, beauty, and grooming services with care and consistency.' },
  { title: 'Nail Artist', description: 'Bring detail and creativity to manicures, pedicures, nail art, and nail care.' },
  { title: 'Bridal Makeup Artist', description: 'Design elegant bridal looks for special occasions with calm, professional service.' },
  { title: 'Front Desk Executive', description: 'Welcome guests, manage appointments, and keep salon operations organized.' },
  { title: 'Salon Manager', description: 'Lead teams, maintain service standards, and support smooth day-to-day salon growth.' },
];

const branchOptions = [
  'Naturals – Perumbakkam',
  'Naturals – Sholinganallur',
  'Naturals – ECR Link Road',
  'Naturals – Nookampalayam',
];

const initialApplication = {
  fullName: '',
  email: '',
  phone: '',
  applyingFor: '',
  preferredBranch: '',
  message: '',
};

const uploadConfig = {
  resume: {
    label: 'Resume Upload',
    accept: '.pdf,.doc,.docx',
    extensions: ['pdf', 'doc', 'docx'],
    formats: 'PDF, DOC, or DOCX · Maximum 5 MB',
  },
  photo: {
    label: 'Photo Upload',
    accept: '.jpg,.jpeg,.png',
    extensions: ['jpg', 'jpeg', 'png'],
    formats: 'JPG, JPEG, or PNG · Maximum 5 MB',
  },
};

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const notificationCopy = {
  success: {
    title: 'Application Submitted Successfully!',
    message: 'Thank you for applying to Naturals. We have received your application and our recruitment team will review it. If your profile matches our requirements, we will contact you shortly.',
  },
  error: {
    title: 'Submission Failed',
    message: 'Unable to submit your application. Please try again.',
  },
};

function ApplicationToast({ notification, onClose }) {
  if (!notification) return null;

  const isSuccess = notification.type === 'success';

  return (
    <div
      className={`application-toast application-toast--${notification.type}${notification.exiting ? ' is-exiting' : ''}`}
      role={isSuccess ? 'status' : 'alert'}
      aria-live={isSuccess ? 'polite' : 'assertive'}
    >
        <span className="application-toast-icon" aria-hidden="true">
          {isSuccess ? (
            <svg viewBox="0 0 24 24"><path d="m6.5 12.5 3.5 3.5 7.5-8" /></svg>
          ) : (
            <svg viewBox="0 0 24 24"><path d="M12 7.5v5.25M12 16.5h.01" /><circle cx="12" cy="12" r="9" /></svg>
          )}
        </span>
        <div className="application-toast-copy">
          <strong>{notificationCopy[notification.type].title}</strong>
          <p>{notification.message || notificationCopy[notification.type].message}</p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close notification">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17" /></svg>
        </button>
    </div>
  );
}

function UploadField({ id, config, file, error, onFileChange, onRemove }) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const selectFile = (selectedFile) => {
    if (selectedFile) onFileChange(id, selectedFile);
  };

  return (
    <div className="recruitment-upload-field">
      <label>{config.label} <em>(Optional)</em></label>
      <div
        className={`recruitment-upload-box${isDragging ? ' is-dragging' : ''}${error ? ' has-error' : ''}`}
        onDragEnter={(event) => { event.preventDefault(); setIsDragging(true); }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={(event) => { event.preventDefault(); setIsDragging(false); }}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          selectFile(event.dataTransfer.files[0]);
        }}
      >
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept={config.accept}
          onChange={(event) => {
            selectFile(event.target.files[0]);
            event.target.value = '';
          }}
        />
        <span className="recruitment-upload-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M12 16V4M7.5 8.5 12 4l4.5 4.5" />
            <path d="M5 14v5h14v-5" />
          </svg>
        </span>
        {file ? (
          <div className="recruitment-file-selected">
            <strong title={file.name}>{file.name}</strong>
            <button type="button" onClick={onRemove}>Remove</button>
          </div>
        ) : (
          <div className="recruitment-upload-copy">
            <strong>Drag and drop your file here</strong>
            <span>or</span>
            <button type="button" onClick={() => inputRef.current?.click()}>Browse Files</button>
          </div>
        )}
      </div>
      <small>{config.formats}</small>
      {error && <span className="recruitment-error" role="alert">{error}</span>}
    </div>
  );
}

function SmileProviders() {
  const [applicationData, setApplicationData] = useState(initialApplication);
  const [files, setFiles] = useState({ resume: null, photo: null });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notification, setNotification] = useState(null);
  const formRef = useRef(null);
  const closeTimerRef = useRef(null);
  const submissionLockRef = useRef(false);

  const closeNotification = () => {
    setNotification((current) => (current ? { ...current, exiting: true } : null));
    window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => setNotification(null), 300);
  };

  const showNotification = (type, message = '') => {
    window.clearTimeout(closeTimerRef.current);
    setNotification({ type, message, exiting: false });
    closeTimerRef.current = window.setTimeout(closeNotification, 4700);
  };

  useEffect(() => () => window.clearTimeout(closeTimerRef.current), []);

  const handleApplyClick = (role) => {
    setApplicationData((current) => ({ ...current, applyingFor: role }));
    setErrors((current) => ({ ...current, applyingFor: undefined }));
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleChange = (event) => {
    const { name } = event.target;
    const value = name === 'phone' ? event.target.value.replace(/\D/g, '') : event.target.value;
    setApplicationData((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const handleBlur = (event) => {
    const { name, value } = event.target;
    let message;
    if (name === 'fullName' && !value.trim()) message = 'Please enter your full name.';
    if (name === 'phone' && !value) message = 'Please enter your phone number.';
    else if (name === 'phone' && value.length < 10) message = 'Phone number must contain at least 10 digits.';
    if (name === 'applyingFor' && !value) message = 'Please select the role you are applying for.';
    if (name === 'preferredBranch' && !value) message = 'Please select your preferred branch.';
    setErrors((current) => ({ ...current, [name]: message }));
  };

  const validateFile = (type, file) => {
    const extension = file.name.split('.').pop()?.toLowerCase();
    if (!uploadConfig[type].extensions.includes(extension)) {
      return `Please select a ${uploadConfig[type].extensions.join(', ').toUpperCase()} file.`;
    }
    if (file.size > MAX_FILE_SIZE) return 'File size must not exceed 5 MB.';
    return '';
  };

  const handleFileChange = (type, file) => {
    const fileError = validateFile(type, file);
    setErrors((current) => ({ ...current, [type]: fileError || undefined }));
    setFiles((current) => ({ ...current, [type]: fileError ? null : file }));
  };

  const removeFile = (type) => {
    setFiles((current) => ({ ...current, [type]: null }));
    setErrors((current) => ({ ...current, [type]: undefined }));
  };

  const validateApplication = () => {
    const nextErrors = {};
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!applicationData.fullName.trim()) nextErrors.fullName = 'Please enter your full name.';
    if (!applicationData.phone) nextErrors.phone = 'Please enter your phone number.';
    else if (applicationData.phone.length < 10) nextErrors.phone = 'Phone number must contain at least 10 digits.';
    if (applicationData.email && !emailPattern.test(applicationData.email.trim())) nextErrors.email = 'Please enter a valid email address.';
    if (!applicationData.applyingFor) nextErrors.applyingFor = 'Please select the role you are applying for.';
    if (!applicationData.preferredBranch) nextErrors.preferredBranch = 'Please select your preferred branch.';
    return nextErrors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    console.info('Recruitment submit triggered');
    if (submissionLockRef.current) return;

    const nextErrors = validateApplication();
    setErrors({ ...nextErrors, resume: errors.resume, photo: errors.photo });
    if (Object.keys(nextErrors).length > 0) return;

    console.info('Validation passed');

    submissionLockRef.current = true;
    setIsSubmitting(true);

    try {
      console.info('Calling Supabase insert');
      const { error } = await supabase
        .from('job_applications')
        .insert({
          full_name: applicationData.fullName.trim(),
          email: applicationData.email?.trim() || null,
          phone: applicationData.phone.trim(),
          applying_for: applicationData.applyingFor,
          preferred_branch: applicationData.preferredBranch,
          message: applicationData.message?.trim() || null,
          resume_url: null,
          photo_url: null,
        });

      if (error) throw error;

      console.info('Supabase insert successful');

      const branchNumber = getBranchWhatsAppNumber(applicationData.preferredBranch);
      const applicationMessage = `Naturals Salon - New Job Application

Name: ${applicationData.fullName.trim()}
Phone: ${applicationData.phone.trim()}
Email: ${applicationData.email?.trim() || 'Not provided'}
Applying For: ${applicationData.applyingFor}
Preferred Branch: ${applicationData.preferredBranch}
Message: ${applicationData.message?.trim() || 'Not provided'}

Application submitted through the Naturals website.`;

      setApplicationData(initialApplication);
      setFiles({ resume: null, photo: null });
      setErrors({});

      if (branchNumber) {
        const whatsappUrl = `https://wa.me/${branchNumber}?text=${encodeURIComponent(applicationMessage)}`;
        window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
        showNotification('success');
      } else {
        showNotification('success', 'Application submitted successfully, but WhatsApp notification could not be opened.');
      }
    } catch (error) {
      const errorCode = error?.code || 'unknown';
      const errorMessage = error?.message || 'Unknown Supabase error';
      console.error('Recruitment Supabase error:', { code: errorCode, message: errorMessage });
      showNotification('error', `Unable to submit your application. ${errorMessage}`);
    } finally {
      submissionLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  const requiredLabel = (text) => <>{text} <b className="required-mark" aria-label="required">*</b></>;

  return (
    <section className="smile-section recruitment-section" id="recruitment">
      <div className="recruitment-header">
        <div className="section-heading"><p>Recruitment</p><h2>Join Our Team</h2></div>
        <p>Build your career with Naturals. We are looking for passionate salon professionals who care about service, skill, and customer happiness.</p>
      </div>

      <div className="recruitment-grid">
        {jobRoles.map((role) => (
          <article className="recruitment-card" key={role.title}>
            <div><span>Open Role</span><h3>{role.title}</h3><p>{role.description}</p></div>
            <button type="button" onClick={() => handleApplyClick(role.title)}>Apply Now</button>
          </article>
        ))}
      </div>

      <form className="recruitment-form" onSubmit={handleSubmit} noValidate ref={formRef}>
        <div className="recruitment-form-header recruitment-field-full">
          <span>Application Form</span><h3>Apply for a Position</h3>
          <p>Fields marked with <b className="required-mark">*</b> are required.</p>
        </div>

        <div className="recruitment-field">
          <label htmlFor="recruitmentFullName">{requiredLabel('Full Name')}</label>
          <input id="recruitmentFullName" name="fullName" onChange={handleChange} onBlur={handleBlur} placeholder="Enter your full name" type="text" value={applicationData.fullName} aria-invalid={Boolean(errors.fullName)} />
          {errors.fullName && <span role="alert">{errors.fullName}</span>}
        </div>

        <div className="recruitment-field">
          <label htmlFor="recruitmentEmail">Email Address <em>(Optional)</em></label>
          <input id="recruitmentEmail" name="email" onChange={handleChange} placeholder="Enter your email address" type="email" value={applicationData.email} aria-invalid={Boolean(errors.email)} />
          {errors.email && <span role="alert">{errors.email}</span>}
        </div>

        <div className="recruitment-field">
          <label htmlFor="recruitmentPhone">{requiredLabel('Phone Number')}</label>
          <input id="recruitmentPhone" name="phone" onChange={handleChange} onBlur={handleBlur} placeholder="Enter at least 10 digits" type="tel" inputMode="numeric" pattern="[0-9]*" value={applicationData.phone} aria-invalid={Boolean(errors.phone)} />
          {errors.phone && <span role="alert">{errors.phone}</span>}
        </div>

        <div className="recruitment-field">
          <label htmlFor="applyingFor">{requiredLabel('Applying For')}</label>
          <select id="applyingFor" name="applyingFor" onChange={handleChange} onBlur={handleBlur} value={applicationData.applyingFor} aria-invalid={Boolean(errors.applyingFor)}>
            <option value="">Select role</option>
            {jobRoles.map((role) => <option key={role.title} value={role.title}>{role.title}</option>)}
          </select>
          {errors.applyingFor && <span role="alert">{errors.applyingFor}</span>}
        </div>

        <div className="recruitment-field recruitment-field-full">
          <label htmlFor="preferredBranch">{requiredLabel('Preferred Branch')}</label>
          <select id="preferredBranch" name="preferredBranch" onChange={handleChange} onBlur={handleBlur} value={applicationData.preferredBranch} aria-invalid={Boolean(errors.preferredBranch)}>
            <option value="">Select branch</option>
            {branchOptions.map((branch) => <option key={branch} value={branch}>{branch}</option>)}
          </select>
          {errors.preferredBranch && <span role="alert">{errors.preferredBranch}</span>}
        </div>

        <div className="recruitment-field recruitment-field-full">
          <label htmlFor="recruitmentMessage">Message <em>(Optional)</em></label>
          <textarea id="recruitmentMessage" name="message" onChange={handleChange} placeholder="Tell us about your skills or experience" rows="5" value={applicationData.message} />
        </div>

        <div className="recruitment-uploads recruitment-field-full">
          {Object.entries(uploadConfig).map(([type, config]) => (
            <UploadField
              key={type}
              id={type}
              config={config}
              file={files[type]}
              error={errors[type]}
              onFileChange={handleFileChange}
              onRemove={() => removeFile(type)}
            />
          ))}
        </div>

        <button className="recruitment-submit" type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
          {isSubmitting ? 'Submitting Application…' : 'Submit Application'}
        </button>
        <ApplicationToast notification={notification} onClose={closeNotification} />
      </form>
    </section>
  );
}

export default SmileProviders;
