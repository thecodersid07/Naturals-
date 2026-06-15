import { useRef, useState } from 'react';

const jobRoles = [
  {
    title: 'Hair Stylist',
    description: 'Create confident looks through cuts, styling, treatments, and personalized hair care.',
  },
  {
    title: 'Beautician',
    description: 'Deliver polished skin, beauty, and grooming services with care and consistency.',
  },
  {
    title: 'Nail Artist',
    description: 'Bring detail and creativity to manicures, pedicures, nail art, and nail care.',
  },
  {
    title: 'Bridal Makeup Artist',
    description: 'Design elegant bridal looks for special occasions with calm, professional service.',
  },
  {
    title: 'Front Desk Executive',
    description: 'Welcome guests, manage appointments, and keep salon operations organized.',
  },
  {
    title: 'Salon Manager',
    description: 'Lead teams, maintain service standards, and support smooth day-to-day salon growth.',
  },
];

const branchOptions = [
  'Naturals - Perumbakkam',
  'Naturals - Sholinganallur',
  'Naturals - ECR Link Road',
  'Naturals - Nookampalayam',
];

const initialApplication = {
  fullName: '',
  phone: '',
  email: '',
  applyingFor: '',
  experience: '',
  preferredBranch: '',
  message: '',
};

// Replace this with the official recruitment WhatsApp number.
const recruitmentWhatsAppNumber = '919999999999';

function SmileProviders() {
  const [applicationData, setApplicationData] = useState(initialApplication);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const formRef = useRef(null);

  const handleApplyClick = (role) => {
    setApplicationData((currentData) => ({
      ...currentData,
      applyingFor: role,
    }));
    setErrors({});
    setSubmitted(false);
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setApplicationData((currentData) => ({
      ...currentData,
      [name]: value,
    }));
    setSubmitted(false);
  };

  const validateApplication = () => {
    const nextErrors = {};
    const phonePattern = /^[0-9+\-\s()]{7,15}$/;
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!applicationData.fullName.trim()) {
      nextErrors.fullName = 'Please enter your full name.';
    }

    if (!phonePattern.test(applicationData.phone.trim())) {
      nextErrors.phone = 'Please enter a valid phone number.';
    }

    if (!emailPattern.test(applicationData.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!applicationData.applyingFor) {
      nextErrors.applyingFor = 'Please select the role you are applying for.';
    }

    if (!applicationData.experience.trim()) {
      nextErrors.experience = 'Please enter your experience.';
    }

    if (!applicationData.preferredBranch) {
      nextErrors.preferredBranch = 'Please select your preferred branch.';
    }

    return nextErrors;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = validateApplication();
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const recruitmentMessage = `Hello Naturals,

I would like to apply for a job.

Name: ${applicationData.fullName.trim()}
Phone: ${applicationData.phone.trim()}
Email: ${applicationData.email.trim()}
Applying For: ${applicationData.applyingFor}
Experience: ${applicationData.experience.trim()}
Preferred Branch: ${applicationData.preferredBranch}
Message: ${applicationData.message.trim() || 'Not specified'}

Please contact me regarding recruitment.`;
    const whatsappUrl = `https://wa.me/${recruitmentWhatsAppNumber}?text=${encodeURIComponent(recruitmentMessage)}`;

    window.open(whatsappUrl, '_blank');
    setSubmitted(true);
    setApplicationData(initialApplication);
  };

  return (
    <section className="smile-section recruitment-section" id="recruitment">
      <div className="recruitment-header">
        <div className="section-heading">
          <p>Recruitment</p>
          <h2>Join Our Team</h2>
        </div>
        <p>
          Build your career with Naturals. We are looking for passionate salon
          professionals who care about service, skill, and customer happiness.
        </p>
      </div>

      <div className="recruitment-grid">
        {jobRoles.map((role) => (
          <article className="recruitment-card" key={role.title}>
            <div>
              <span>Open Role</span>
              <h3>{role.title}</h3>
              <p>{role.description}</p>
            </div>
            <button type="button" onClick={() => handleApplyClick(role.title)}>
              Apply Now
            </button>
          </article>
        ))}
      </div>

      <form
        className="recruitment-form"
        onSubmit={handleSubmit}
        noValidate
        ref={formRef}
      >
        <div className="recruitment-form-header">
          <span>Application Form</span>
          <h3>Apply for a Position</h3>
        </div>

        <div className="recruitment-field">
          <label htmlFor="recruitmentFullName">Full Name</label>
          <input
            id="recruitmentFullName"
            name="fullName"
            onChange={handleChange}
            placeholder="Enter your full name"
            type="text"
            value={applicationData.fullName}
          />
          {errors.fullName && <span>{errors.fullName}</span>}
        </div>

        <div className="recruitment-field">
          <label htmlFor="recruitmentPhone">Phone Number</label>
          <input
            id="recruitmentPhone"
            name="phone"
            onChange={handleChange}
            placeholder="Enter your phone number"
            type="tel"
            value={applicationData.phone}
          />
          {errors.phone && <span>{errors.phone}</span>}
        </div>

        <div className="recruitment-field">
          <label htmlFor="recruitmentEmail">Email</label>
          <input
            id="recruitmentEmail"
            name="email"
            onChange={handleChange}
            placeholder="Enter your email"
            type="email"
            value={applicationData.email}
          />
          {errors.email && <span>{errors.email}</span>}
        </div>

        <div className="recruitment-field">
          <label htmlFor="applyingFor">Applying For</label>
          <select
            id="applyingFor"
            name="applyingFor"
            onChange={handleChange}
            value={applicationData.applyingFor}
          >
            <option value="">Select role</option>
            {jobRoles.map((role) => (
              <option key={role.title} value={role.title}>
                {role.title}
              </option>
            ))}
          </select>
          {errors.applyingFor && <span>{errors.applyingFor}</span>}
        </div>

        <div className="recruitment-field">
          <label htmlFor="experience">Experience</label>
          <input
            id="experience"
            name="experience"
            onChange={handleChange}
            placeholder="Example: 2 years"
            type="text"
            value={applicationData.experience}
          />
          {errors.experience && <span>{errors.experience}</span>}
        </div>

        <div className="recruitment-field">
          <label htmlFor="preferredBranch">Preferred Branch</label>
          <select
            id="preferredBranch"
            name="preferredBranch"
            onChange={handleChange}
            value={applicationData.preferredBranch}
          >
            <option value="">Select branch</option>
            {branchOptions.map((branch) => (
              <option key={branch} value={branch}>
                {branch}
              </option>
            ))}
          </select>
          {errors.preferredBranch && <span>{errors.preferredBranch}</span>}
        </div>

        <div className="recruitment-field recruitment-field-full">
          <label htmlFor="recruitmentMessage">Message</label>
          <textarea
            id="recruitmentMessage"
            name="message"
            onChange={handleChange}
            placeholder="Tell us about your skills or preferred role"
            rows="5"
            value={applicationData.message}
          />
        </div>

        <button className="recruitment-submit" type="submit">
          Submit Application
        </button>

        {submitted && (
          <p className="recruitment-success">
            Thank you! Your application details are ready in WhatsApp.
          </p>
        )}
      </form>
    </section>
  );
}

export default SmileProviders;
