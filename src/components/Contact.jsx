import { useState } from "react";
import branches from "../data/branches.js";

const serviceOptions = [
  "Hair Care",
  "Skin Care",
  "Body Care",
  "Nail Care",
  "Men's Grooming",
  "Product Enquiry",
];

const timeOptions = [
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "2:00 PM",
  "3:00 PM",
  "4:00 PM",
  "5:00 PM",
  "6:00 PM",
];

const initialForm = {
  fullName: "",
  phone: "",
  branch: "",
  service: "",
  preferredDate: "",
  preferredTime: "",
  message: "",
};

// Sample WhatsApp numbers. Replace these values with the real branch numbers later.
const branchWhatsAppNumbers = {
  "Naturals Signature - Perumbakkam": "72000 11011",
  "Naturals - Sholinganallur": "73586 99829",
  "Naturals - ECR Link Road": "95000 92927",
  "Naturals Signature - Nookampalayam": "72005 11011",
};

const createWhatsAppUrl = (phoneNumber, message) => {
  const cleanPhoneNumber = phoneNumber.replace(/\D/g, "");
  return `https://wa.me/${cleanPhoneNumber}?text=${encodeURIComponent(message)}`;
};

const contactDetails = [
  {
    label: "4 Chennai Branches",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 10h14l-1.2-5.2H6.2L5 10Z" />
        <path d="M6.3 10v9M17.7 10v9M4 19h16M8.5 19v-6h7v6" />
        <path d="M3.5 10h17" />
      </svg>
    ),
  },
  {
    label: "Professional Stylists",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="8" r="4" />
        <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
      </svg>
    ),
  },
  {
    label: "Quick Confirmation",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="8" />
        <path d="M12 7v5l3 2" />
      </svg>
    ),
  },
];

function Contact() {
  const [formData, setFormData] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));
    setSubmitted(false);
  };

  const validateForm = () => {
    const nextErrors = {};
    const phonePattern = /^[0-9+\-\s()]{7,15}$/;

    if (!formData.fullName.trim()) {
      nextErrors.fullName = "Please enter your full name.";
    }

    if (!phonePattern.test(formData.phone.trim())) {
      nextErrors.phone = "Please enter a valid phone number.";
    }

    if (!formData.branch) {
      nextErrors.branch = "Please select a branch.";
    }

    if (!formData.service) {
      nextErrors.service = "Please select a service.";
    }

    if (!formData.preferredDate) {
      nextErrors.preferredDate = "Please choose a preferred date.";
    }

    return nextErrors;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = validateForm();
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length === 0) {
      const branchPhoneNumber = branchWhatsAppNumbers[formData.branch];

      if (!branchPhoneNumber) {
        setErrors({ branch: "Please select a valid branch." });
        return;
      }

      const appointmentMessage = `Hello Naturals,

I would like to book an appointment.

Name: ${formData.fullName.trim()}
Phone: ${formData.phone.trim()}
Branch: ${formData.branch}
Service: ${formData.service}
Preferred Date: ${formData.preferredDate}
Preferred Time: ${formData.preferredTime || "Not specified"}
Message: ${formData.message.trim() || "Not specified"}

Please confirm my appointment.`;
      const whatsappUrl = createWhatsAppUrl(branchPhoneNumber, appointmentMessage);
      window.open(whatsappUrl, "_blank");
      setSubmitted(true);
      setFormData(initialForm);
      setPrivacyAccepted(false);
    }
  };

  return (
    <section className="contact-section" id="contact">
      <div className="contact-layout">
        <div className="contact-info">
          <div className="section-heading">
            <p>Book Appointment</p>
            <h2>
              Book Your <span>Naturals</span> Experience
            </h2>
          </div>
          <p className="contact-subtitle">
            Choose your preferred branch, service, and date. Our team will get
            in touch to confirm your appointment.
          </p>
          <div className="contact-details" aria-label="Appointment details">
            {contactDetails.map((detail) => (
              <div className="contact-detail-row" key={detail.label}>
                <span aria-hidden="true">{detail.icon}</span>
                <strong>{detail.label}</strong>
              </div>
            ))}
          </div>
          <div className="contact-divider" aria-hidden="true"></div>
        </div>

        <form className="contact-form" onSubmit={handleSubmit} noValidate>
          <div className="contact-form-header">
            <span aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M7 3v3M17 3v3M4 9h16M6 5h12a2 2 0 0 1 2 2v13H4V7a2 2 0 0 1 2-2Z" />
              </svg>
            </span>
            <h3>Booking Details</h3>
          </div>

          <div className="form-field">
            <label htmlFor="fullName">Full Name</label>
            <input
              id="fullName"
              name="fullName"
              onChange={handleChange}
              placeholder="Enter your full name"
              type="text"
              value={formData.fullName}
            />
            {errors.fullName && <span>{errors.fullName}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="phone">Phone Number</label>
            <input
              id="phone"
              name="phone"
              onChange={handleChange}
              placeholder="Enter your phone number"
              type="tel"
              value={formData.phone}
            />
            {errors.phone && <span>{errors.phone}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="branch">Select Branch</label>
            <select
              id="branch"
              name="branch"
              onChange={handleChange}
              value={formData.branch}
            >
              <option value="">Choose your branch</option>
              {branches.map((branch) => (
                <option key={branch.id} value={branch.name}>
                  {branch.name}
                </option>
              ))}
            </select>
            {errors.branch && <span>{errors.branch}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="service">Select Service</label>
            <select
              id="service"
              name="service"
              onChange={handleChange}
              value={formData.service}
            >
              <option value="">Choose a service</option>
              {serviceOptions.map((service) => (
                <option key={service} value={service}>
                  {service}
                </option>
              ))}
            </select>
            {errors.service && <span>{errors.service}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="preferredDate">Preferred Date</label>
            <input
              id="preferredDate"
              name="preferredDate"
              onChange={handleChange}
              type="date"
              value={formData.preferredDate}
            />
            {errors.preferredDate && <span>{errors.preferredDate}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="preferredTime">Preferred Time</label>
            <select
              id="preferredTime"
              name="preferredTime"
              onChange={handleChange}
              value={formData.preferredTime}
            >
              <option value="">Select time</option>
              {timeOptions.map((time) => (
                <option key={time} value={time}>
                  {time}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field full-field">
            <label htmlFor="message">Additional Notes (Optional)</label>
            <textarea
              id="message"
              name="message"
              onChange={handleChange}
              placeholder="Tell us about your requirements"
              rows="5"
              value={formData.message}
            />
          </div>

          <button className="submit-button" type="submit">
            Book Appointment <span aria-hidden="true">&rarr;</span>
          </button>
          <label className="privacy-note">
            <input
              checked={privacyAccepted}
              onChange={(event) => setPrivacyAccepted(event.target.checked)}
              type="checkbox"
            />
            Your details are used only to contact you about your appointment.
          </label>

          {submitted && (
            <p className="success-message">
              Thank you! Our team will contact you shortly.
            </p>
          )}
        </form>
      </div>
    </section>
  );
}

export default Contact;
