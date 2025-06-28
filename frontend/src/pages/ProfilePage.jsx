import {
    Card,
    CardBody,
    CardHeader,
    CardFooter,
    Avatar,
    Typography,
    Tabs,
    TabsHeader,
    Tab,
    Switch,
    Tooltip,
    Button,
} from "@material-tailwind/react";
import {
    HomeIcon,
    ChatBubbleLeftEllipsisIcon,
    Cog6ToothIcon,
    PencilIcon,
} from "@heroicons/react/24/solid";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faGithub, faLinkedin, faInstagram } from "@fortawesome/free-brands-svg-icons";
import { Link } from "react-router-dom";
import { ProjectsSidenav } from "@/components/layouts";
import { ProfileHeaderCard, ProfileInfoCard, MessageCard, EducationCard, ExperienceCard, SkillsCard, ProjectsCard } from "@/components/cards";
import { interactiveProjectsData, contactInfoData, educationData, experienceData, skillsData, personalProjectsData } from "@/data";


export function Profile() {
    return (
        <div className="flex flex-col md:flex-row min-h-screen bg-gray-50">
            {/* Sidebar */}
            <ProjectsSidenav projectsData={interactiveProjectsData} className= {"w-full md:w-80  p-4 bg-white shadow-lg rounded-xl md:sticky md:top-0 mr-2 ml-2"} />

            {/* Main Content */}
            <main className="flex-1 p-4">
                {/* Banner */}
                <div className="relative mt-0 h-72 w-full overflow-hidden rounded-xl bg-[url('/img/background-image.jpg')] bg-cover bg-center">
                    <div className="absolute inset-0 bg-gray-900/75" />
                </div>

                {/* Profile Card */}
                <Card className="mx-3 -mt-16 mb-6 lg:mx-4">
                    <CardBody className="p-4">
                        <div className="mb-10 flex items-center justify-between flex-wrap gap-6">
                            <ProfileHeaderCard
                                avatarSrc="/img/profile_image.jpg"
                                name="Aleksandar Paripović"
                                role="Junior Software Engineer"
                            />
                        </div>

                        {/* Info / Education / Experience */}
                        <div className="grid grid-cols-1 mb-12 gap-12 px-4 lg:grid-cols-2 xl:grid-cols-2 items-start">
                            <ProfileInfoCard contactInfoData={contactInfoData} />
                            <EducationCard educationData={educationData} />
                            <ExperienceCard experienceData={experienceData} />
                            <SkillsCard skillsData={skillsData} />
                        </div>

                        {/* Projects Grid */}
                        <div className="relative px-4 pb-8 pt-6 bg-gradient-to-br from-white via-gray-50 to-gray-100 rounded-2xl shadow-lg">
                            <Typography
                                variant="h6"
                                color="blue-gray"
                                className="mb-4 text-2xl font-semibold text-gray-800"
                            >
                                Projects
                            </Typography>

                            {/* Center the carousel and give it some breathing room */}
                            <div className="mx-auto max-w-screen-xl">
                                <ProjectsCard projectsData={personalProjectsData} />
                            </div>
                        </div>

                    </CardBody>
                </Card>
            </main>
        </div>
    );
}

export default Profile;
