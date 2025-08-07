import React, { useState } from 'react';
import { useMutation, useQuery } from 'react-query';
import axios from 'axios';
import 'tailwindcss/tailwind.css';

const API_URL = 'https://api.sunshinemontessoriecr.in';

export const AlumniRegistration = () => {
  const [yearOfPassing, setYearOfPassing] = useState('');
  //const [experienceAtSunshine, setExperienceAtSunshine] = useState('');
  // const [currentStatus, setCurrentStatus] = useState('');

  const [admissionNumber, setAdmissionNumber] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [name, setName] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [dob, setDob] = useState('');
  const [school, setSchool] = useState('');
  const [alumniDetails, setAlumniDetails] = useState(null);
  const [step, setStep] = useState(1);
  const [gender, setGender] = useState('');
  const [description, setDescription] = useState('');
  const [contactInfo, setContactInfo] = useState({ email: '', mobile: '' });
  const [degrees, setDegrees] = useState([{ degree: '', institution: '', year: '' }]);
  const [experience, setExperience] = useState({ designation: '', years: '', organization: '' });
  const [profileImage, setProfileImage] = useState(null);  // Profile image state
  const [studentId, setStudentId] = useState(null);
  const [isLoading, setIsLoading] = useState(null);

  const formatDate = (date) => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };
  const formattedDOB = formatDate(dob);


  const fetchAlumniDetails = async () => {
    // const params = {
    //   school,
    //   ...(admissionNumber && { admissionNumber }),
    //   ...(name && { name }),
    //   ...(dob && { dob }),
    //   ...(gender && { gender }),
    //   ...(rollNumber && { rollNumber }),
    // };

    const queryFilters = {
      $or: [
        { ADMISSION_NO: { $eq: admissionNumber } },
        { Roll_No: { $eq: rollNumber } }
      ]
    };

    if (name && dob) {
      queryFilters.$or.push({
        $and: [
          { CNAME: { $eq: name } },
          { DOB: { $eq: formattedDOB } }
        ]
      });
    }

    const response = await axios.get(`${API_URL}/api/student-lists`, {
      params: { filters: queryFilters }
    });

    // console.log(response.data?.data?.[0], 'Response of alumni');
    return response.data?.data?.[0];
  };


  const { data, refetch, isFetching } = useQuery(
    'alumniCheck',
    fetchAlumniDetails,
    {
      enabled: false,  // Only fetch when triggered
      onSuccess: (data) => {
        // console.log('API Response:', data);

        // if (!data?.length) {
        //   alert('No school data found.');
        //   return;
        // }

        // Find the selected school data

        // console.log('Matching alumni found:', data);

        if (data) {
          setAlumniDetails(data);  // Set matched alumni details
          setStudentId(data?.id);
          setStep(2);  // Proceed to the next step
        } else {
          alert('No alumni found with provided details.');
        }
      },
      onError: () => {
        alert('Error fetching alumni details.');
      },
    }
  );





  const mutation = useMutation(
    (newAlumniData) => axios.post(`${API_URL}/api/alumnis`, newAlumniData, {
      headers: {
        'Content-Type': 'multipart/form-data', // Ensures the server can handle file uploads
      },
    }),
    {
      onSuccess: () => {
        alert("Alumni data saved successfully.");
      },
      onError: () => {
        alert("Failed to save alumni data.");
      },
    }
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!school) {
      alert('Please select a school.');
      return;
    }
    refetch();

  };


  const handleFinalSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const response = await axios.post(`${API_URL}/api/alumnis?populate=*`, {
        data: {
          Email: contactInfo.email,
          MobileNumber: contactInfo.mobile,
          Year_of_passing: yearOfPassing,
          // Experience_at_Sunshine: experienceAtSunshine, // New field
          // Current_Status: currentStatus, // New field
          Degree: degrees.map((degree, index) => ({
            id: index + 1, // or use another identifier if necessary
            Degree: degree.degree, // replace `degree.degreeName` with the actual property in `degrees`
            Instituition: degree.institution, // replace with actual property
            Year: degree.year  // replace with actual property
          })),
          Description: description,
          school: school,
          // Work_Experience: {
          //   Designation: experience.designation,
          //   Years_Of_Experience: experience.years,
          //   Organization: experience.organization
          // },
          Work_Experience: {
            Designation: experience.designation,
            Years_Of_Experience: experience.years ? Number(experience.years) : null,
            Organization: experience.organization
          },
          student_list: studentId
        }
      });

      // console.log('Response:DATA', response.data);
      const formData = new FormData();
      // console.log('Response:ID', response?.data?.data?.id);
      // console.log('Response:IMAGE',profileImage );
      if (profileImage) {
        formData.append('files', profileImage);
        formData.append('field', 'Profile');
        // console.log('Response ID:', response?.data?.data?.id);
        if (response?.data?.data?.id) {
          formData.append('refId', response?.data?.data?.id);
        } else {
          // console.log('No valid ID found in response');
        }
        formData.append('ref', 'api::alumni.alumni')
      }

      // console.log('FormData Entries:', formData.entries());
      // console.log(formData,' Form Data');

      await axios.post(`${API_URL}/api/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      }); // Upload the profile image if available
      setIsLoading(false);
      alert('Form submitted successfully')
      window.location.reload();
    } catch (error) {
      console.error('Error submitting profile data:', error);
    }
  };

  const handleImageChange = (e) => {
    setProfileImage(e.target.files[0]); // Update profile image state when a file is selected
  };

  const addDegreeField = () => {
    setDegrees([...degrees, { degree: '', institution: '', year: '' }]);
  };

  const handleDegreeChange = (index, field, value) => {
    const updatedDegrees = degrees.map((degree, idx) =>
      idx === index ? { ...degree, [field]: value } : degree
    );
    setDegrees(updatedDegrees);
  };

  return (
    <div className="max-w-xl mx-auto mb-10 shadow-xl ">
      <h2 className="text-3xl font-bold  uppercase text-center">Alumni Registration</h2>
      <p className='text-red-500 text-center mb-4'>(Select Your school and Provide any of the details below)</p>

      {step === 1 && (
        <form onSubmit={handleSubmit} className="space-y-4 shadow-lg p-6">
          {/* School Selection */}
          <label className="block">
            <span className="text-gray-700">Select School <span className='text-red-600 font-bold text-xl'>*</span></span>
            <select
              value={school}
              onChange={(e) => setSchool(e.target.value)}
              className="mt-1 block w-full p-2 border rounded"
              required
            >
              <option value="">--Select School--</option>
              <option value="SSM">Sunshine  SSM Senior Secondary School</option>
              {/* <option value="Sarada">SARADA</option> */}
              <option value="Chennai">Sunshine Chennai Senior Secondary School</option>
            </select>
          </label>

          {/* Admission Number */}
          <label className="block">
            <span className="text-gray-700">Admission Number</span>
            <input
              type="text"
              value={admissionNumber}
              onChange={(e) => setAdmissionNumber(e.target.value)}
              className="mt-1 block w-full p-2 border rounded"
              placeholder="Enter Admission Number"
            />
          </label>

          <p className="text-center text-gray font-bold">OR</p>

          {/* Roll Number */}
          <label className="block">
            <span className="text-gray-700">Exam Roll Number (10th or 12th Public exam number)</span>
            <input
              type="text"
              value={rollNumber}
              onChange={(e) => setRollNumber(e.target.value)}
              className="mt-1 block w-full p-2 border rounded"
              placeholder="Enter your exam Roll Number"
            />
          </label>

          <p className="text-center text-gray font-bold">OR</p>

          {/* Other Basic Details */}
          <label className="block">
            <span className="text-gray-700">Name as per 10th or 12th marksheet</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 block w-full p-2 border rounded"
              placeholder="Enter Full Name"
              required={!admissionNumber && !rollNumber}
            />
          </label>

          {/* <label className="block">
            <span className="text-gray-700">Father's Name</span>
            <input
              type="text"
              value={fatherName}
              onChange={(e) => setFatherName(e.target.value)}
              className="mt-1 block w-full p-2 border rounded"
              placeholder="Enter Father's Name"
              required={!admissionNumber && !rollNumber}
            />
          </label> */}

          {/* Gender Selection */}
          <label className="block">
            <span className="text-gray-700">Gender</span>
            <div className="mt-1 flex space-x-4">
              <label className="inline-flex items-center">
                <input
                  type="radio"
                  name="gender"
                  value="male"
                  onChange={(e) => setGender(e.target.value)}
                  className="form-radio text-blue-600"
                  required={!admissionNumber && !rollNumber}
                />
                <span className="ml-2">Male</span>
              </label>
              <label className="inline-flex items-center">
                <input
                  type="radio"
                  name="gender"
                  value="female"
                  onChange={(e) => setGender(e.target.value)}
                  className="form-radio text-blue-600"
                  required={!admissionNumber && !rollNumber}
                />
                <span className="ml-2">Female</span>
              </label>
              <label className="inline-flex items-center">
                <input
                  type="radio"
                  name="gender"
                  value="other"
                  onChange={(e) => setGender(e.target.value)}
                  className="form-radio text-blue-600"
                  required={!admissionNumber && !rollNumber}
                />
                <span className="ml-2">Other</span>
              </label>
            </div>
          </label>

          <label className="block">
            <span className="text-gray-700">Date of Birth</span>
            <input
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              className="mt-1 block w-full p-2 border rounded"
              required={!admissionNumber && !rollNumber}
            />
          </label>

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 rounded mt-4 hover:bg-blue-700"
            disabled={isFetching}
          >
            {isFetching ? 'Checking...' : 'Next Step'}
          </button>
        </form>
      )}

      {step === 2 && alumniDetails && (
        <form onSubmit={handleFinalSubmit} className="space-y-4 shadow-lg p-6">
          <h3 className="text-xl font-semibold text-center">Additional Information</h3>

          {/* Contact Information */}
          <label className="block">
            <span className="text-gray-700">Email</span>
            <input
              type="email"
              value={contactInfo.email}
              onChange={(e) => setContactInfo({ ...contactInfo, email: e.target.value })}
              className="mt-1 block w-full p-2 border rounded"
              placeholder="Enter Email"
              required
            />
          </label>

          <label className="block">
            <span className="text-gray-700">Mobile Number</span>
            <input
              type="text" // Use text type to handle maxLength validation properly
              value={contactInfo.mobile}
              onChange={(e) => setContactInfo({
                ...contactInfo,
                mobile: e.target.value.replace(/\D/g, '') // Only allow numbers
              })}
              className="mt-1 block w-full p-2 border rounded"
              placeholder="Enter Mobile Number"
              pattern="\d{10}" // Only allows 10 digits
              maxLength={10}   // Limits input to 10 characters
              required
            />
          </label>

          {/* School Selection */}
          <label className="block">
            <span className="text-gray-700">Select School</span>
            <select
              value={school}
              onChange={(e) => setSchool(e.target.value)}
              className="mt-1 block w-full p-2 border rounded"
              required
            >
              <option value="">--Select School--</option>
              <option value="SSM">Sunshine  SSM Senior Secondary School</option>
              {/* <option value="SARADA">SARADA</option> */}
              <option value="Chennai">Sunshine Chennai Senior Secondary School</option>
            </select>
          </label>
          {/* Year of passing */}
          <label className="block">
            <span className="text-gray-700">Batch</span>
            <input
              type="number"
              value={yearOfPassing}
              onChange={(e) => setYearOfPassing(e.target.value)}
              className="mt-1 block w-full p-2 border rounded"
              placeholder="Enter Year of Passing"
              min="1950"
              max={new Date().getFullYear()}
              required
            />
          </label>
          {/* Current Status */}

          {/* <label className="block">
            <span className="text-gray-700">Current Status</span>
            <input
              type="text"
              value={currentStatus}
              onChange={(e) => setCurrentStatus(e.target.value)}
              className="mt-1 block w-full p-2 border rounded"
              // placeholder="E.g., Software Engineer at Google, Studying at Harvard, Entrepreneur, etc."
              required
            />
          </label> */}

          {/* Experience at Sunshine */}
          
          {/* <label className="block">
            <span className="text-gray-700">Experience at Sunshine</span>
            <textarea
              value={experienceAtSunshine}
              onChange={(e) => setExperienceAtSunshine(e.target.value)}
              className="mt-1 block w-full p-2 border rounded"
              placeholder="Share your experiences at Sunshine"
              rows="4"
              required
            />
          </label>*/}




          {/* Profile Image Upload */}
          <label className="block">
            <span className="text-gray-700">Profile Image</span>
            <input type="file" onChange={handleImageChange} className="mt-1 block w-full" required />
          </label>

          {/* Education Information */}
          <h4 className="text-lg font-semibold">Degrees</h4>
          {degrees.map((degree, index) => (
            <div key={index} className="space-y-2 border p-4 rounded mb-2">
              <label className="block">
                <span className="text-gray-700">Degree</span>
                <input
                  type="text"
                  value={degree.degree}
                  onChange={(e) => handleDegreeChange(index, 'degree', e.target.value)}
                  className="mt-1 block w-full p-2 border rounded"
                  placeholder="e.g., Bachelor, Master, PhD"
                />
              </label>
              <label className="block">
                <span className="text-gray-700">Institution</span>
                <input
                  type="text"
                  value={degree.institution}
                  onChange={(e) => handleDegreeChange(index, 'institution', e.target.value)}
                  className="mt-1 block w-full p-2 border rounded"
                  placeholder="Enter Institution Name"
                />
              </label>
              <label className="block">
                <span className="text-gray-700">Year</span>
                <input
                  type="number"
                  value={degree.year}
                  onChange={(e) => handleDegreeChange(index, 'year', e.target.value)}
                  className="mt-1 block w-full p-2 border rounded"
                  placeholder="Enter Year"
                />
              </label>
            </div>
          ))}
          <button type="button" onClick={addDegreeField} className="text-blue-600 hover:underline">
            + Add Another Degree
          </button>

          {/* Work Experience Information */}
          <h4 className="text-lg font-semibold mt-4">Current Work Experience</h4>
          <label className="block">
            <span className="text-gray-700">Designation</span>
            <input
              type="text"
              value={experience.designation}
              onChange={(e) => setExperience({ ...experience, designation: e.target.value })}
              className="mt-1 block w-full p-2 border rounded"
              placeholder="e.g., Software Engineer, Teacher"
              required
            />
          </label>

          <label className="block">
            <span className="text-gray-700">Years of Experience(if any)</span>
            <input
              type="number"
              value={experience.years}
              onChange={(e) => setExperience({ ...experience, years: e.target.value })}
              className="mt-1 block w-full p-2 border rounded"
              placeholder="Enter Years of Experience"
            />
          </label>

          <label className="block">
            <span className="text-gray-700">Organization Name</span>
            <input
              type="text"
              value={experience.organization}
              onChange={(e) => setExperience({ ...experience, organization: e.target.value })}
              className="mt-1 block w-full p-2 border rounded"
              placeholder="Enter Organization Name"
            />
          </label>

          <label className="block">
            <span className="text-gray-700">Your Experience in Sunshine</span>
            <textarea
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 block w-full p-2 border rounded"
              placeholder="Share your Experience in Sunshine"
              required
            />
          </label>

          <button
            type="submit"
            className="w-full bg-green-600 text-white py-2 rounded mt-4 hover:bg-green-700"
          >
            {isLoading ? "please wait.." : "Submit"}
          </button>
        </form>
      )}

      {/* {step === 3 && (
         <form onSubmit={handleImageUpload} className="space-y-4">
           <h3 className="text-xl font-semibold text-center">Your Recent Photo</h3>
 
     
          <button
            type="submit"
            className="w-full bg-green-600 text-white py-2 rounded mt-4 hover:bg-green-700"
          >
            Submit
          </button>
        </form>
      )} */}
    </div>
  );
};
