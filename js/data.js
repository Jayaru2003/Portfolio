// Portfolio Data - Edit this file to customize your portfolio
const portfolioData = {
    // Personal Information
    profile: {
        fullName: "Jayaru Manilka",
        title: "Full-stack developer and computer science undergraduate",
        bio: "I build web, mobile and backend applications, and deploy them to AWS and Azure.",
        // Each item is one paragraph
        aboutDescription: [
            "I'm a computer science undergraduate at the Sri Lanka Institute of Information Technology (SLIIT), with hands-on experience in full-stack web and mobile development through academic and personal projects.",
            "I work with JavaScript, TypeScript, React, Node.js, Express, Java, Spring Boot, Kotlin and .NET, and with both relational and NoSQL databases. On the cloud side, I've containerised applications with Docker, deployed them to AWS ECS and Azure, and automated builds and releases with GitHub Actions.",
            "I enjoy building applications that are easy to use, solving technical problems and learning new technologies."
        ],
        profileImageUrl: "https://raw.githubusercontent.com/Jayaru2003/Portfolio/refs/heads/images/DF%20(421).jpg",
        cvUrl: "#", // Link to your CV. The Download CV button stays hidden while this is "#"
        emailAddress: "jayarumanilka@gmail.com",
        phoneNumber: "+94 70 679 6634",
        location: "Galle, Sri Lanka",
        githubUrl: "https://github.com/Jayaru2003",
        linkedinUrl: "https://www.linkedin.com/in/jayaru-manilka-85b3192aa",
        instagramUrl: "https://www.instagram.com/jaya_ru/"
    },

    // Projects with an imageUrl (or a list of services) are shown large.
    // The rest go in the "More projects" list. Every link is optional.
    projects: [
        {
            title: "HealthBridge healthcare platform",
            date: "May to June 2026",
            description: "Node.js and TypeScript microservices behind an API gateway with JWT authentication, passing messages through Kafka. Deployed to AWS ECS, with infrastructure managed in Terraform.",
            techStack: "Node.js, TypeScript, Express, PostgreSQL, MongoDB, Redis, Kafka, Docker, AWS ECS, Terraform",
            githubUrl: "https://github.com/Jayaru2003/HealthBridge-Helathcare_App",
            services: {
                entry: "API gateway",
                items: ["Auth", "Patient", "Appointment", "Prescription", "Billing", "Notification"]
            }
        },
        {
            title: "Cloth Haven e-commerce platform",
            date: "2025",
            description: "An online clothing shop with a Spring Boot REST API for products, cart and orders, and a React frontend. Load tested with JMeter under concurrent users.",
            imageUrl: "https://raw.githubusercontent.com/Jayaru2003/Portfolio/refs/heads/images/Cloth-heaven.png",
            techStack: "Java 17, Spring Boot, React, MySQL, Playwright, Postman, JMeter",
            githubUrl: "https://github.com/Jayaru2003/Cloth-Haven",
            demoUrl: "https://drive.google.com/file/d/1ciE72vGYggRwao9NxhAWwWi5lW4zZrIM/view?usp=drivesdk"
        },
        {
            title: "TestLang Compiler",
            date: "2025",
            description: "A small language for describing HTTP tests. A scanner and parser translate each .test file into a JUnit 5 class that runs against a local backend.",
            imageUrl: "https://raw.githubusercontent.com/Jayaru2003/Portfolio/refs/heads/images/testlang1.png",
            techStack: "Java, Lex, Yacc, JUnit 5, Spring Boot",
            githubUrl: "https://github.com/Jayaru2003/testlang-compiler",
            demoUrl: "https://drive.google.com/file/d/1eQanehz7EitVN0xVswIWowzDMdkmodwf/view?usp=sharing"
        },
        {
            title: "Enterprise asset and maintenance system",
            date: "February to May 2026",
            description: "REST APIs in C# for asset and maintenance workflows, with a React frontend. Containerised with Docker and deployed to Azure through GitHub Actions, with Selenium, Postman and JMeter tests.",
            techStack: ".NET Web API, React, MySQL, Docker, Azure, GitHub Actions"
        },
        {
            title: "TaskFlow task management",
            date: "April 2026",
            description: "A task management app with JWT authentication and role-based access control, plus automated end-to-end tests in Playwright.",
            techStack: "Java, Spring Boot, React, MySQL, Playwright",
            githubUrl: "https://github.com/Jayaru2003/TaskFlow",
            liveUrl: "https://task-flow-one-rust.vercel.app"
        },
        {
            title: "FundTrail finance tracker",
            date: "October 2026",
            description: "An Android app for tracking income, expenses and savings goals. It works offline and syncs through Firestore, with email and Google sign-in.",
            techStack: "Kotlin, Jetpack Compose, Firebase, Room, Hilt, MVVM",
            githubUrl: "https://github.com/Jayaru2003/Fundtrail-android",
            demoUrl: "https://github.com/user-attachments/assets/d57ece8d-14c4-47fa-8241-902a94e24962"
        },
        {
            title: "FoodHub restaurant ordering",
            date: "2026",
            description: "A restaurant shop with menu search, a cart, PayHere sandbox payments and WhatsApp ordering, plus an admin panel for stock and orders.",
            techStack: "JavaScript, PostgreSQL, Vercel, Render",
            githubUrl: "https://github.com/Jayaru2003/FoodHub-Restaurant-E-Commerce-Platform",
            liveUrl: "https://food-hub-restaurant-e-commerce-plat.vercel.app"
        },
        {
            title: "Weekly report generator",
            date: "2026",
            description: "A team reporting system with role-based sign-in, weekly reports, project tracking and analytics dashboards.",
            techStack: "Java, Spring Boot, React, PostgreSQL",
            githubUrl: "https://github.com/Jayaru2003/Weekly-Report-Generator-Team-Dashboard"
        },
        {
            title: "Student app",
            date: "February 2026",
            description: "A student records app deployed with Azure App Service and Azure Static Web Apps.",
            techStack: "React, ASP.NET Core, Azure SQL",
            githubUrl: "https://github.com/Jayaru2003/Student-app"
        }
    ],

    // Skills: one group per layer of the particle stack, so keep six groups
    skills: {
        "Cloud & DevOps": ["AWS", "Azure", "Docker", "Terraform", "GitHub Actions", "Linux"],
        "Backend": ["Node.js", "Express", "Spring Boot", "ASP.NET Core"],
        "Frontend & mobile": ["React", "HTML", "CSS", "Android", "Jetpack Compose"],
        "Databases": ["PostgreSQL", "MySQL", "MongoDB", "Redis", "Firestore"],
        "Languages": ["Java", "JavaScript", "TypeScript", "Python", "Kotlin", "C#", "C"],
        "Testing": ["Playwright", "Selenium", "Postman", "JMeter", "JUnit"]
    },

    // Education, certificates and activities
    background: {
        "Degree and school": [
            ["BSc (Hons) in Computer Science", "Sri Lanka Institute of Information Technology (SLIIT), graduating 2027"],
            ["GCE Advanced Level, Physical Science", "Mahinda College, Galle"]
        ],
        "Certificates": [
            ["100 Days of Cloud (AWS)", "KodeKloud"],
            ["100 Days of Cloud (Azure)", "KodeKloud"],
            ["Cloud Practitioner Essentials", "AWS"],
            ["SimuLearn: Cloud Practitioner", "AWS training badge"]
        ],
        "Activities": [
            ["CyberShield cyber security event", "IEEE CS SLIIT, logistics team, 2026"],
            ["Xtreme coding event", "IEEE CS SLIIT, logistics team, 2025"]
        ]
    }
};

// Export the data
export default portfolioData;
