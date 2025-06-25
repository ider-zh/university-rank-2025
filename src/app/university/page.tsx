
'use client'
import React, { useState, useEffect } from 'react';

import { useSearchParams } from "next/navigation";
import UniversityHeader from '~/app/_components/university/UniversityHeader';
import UniversityDescription from '~/app/_components/university/UniversityDescription';
import InfoBox from '~/app/_components/university/InfoBox';
import CampusPhotos from '~/app/_components/university/CampusPhotos';
import FamousAlumni from '~/app/_components/university/FamousAlumni';
import News from '~/app/_components/university/News';
import Socials from '~/app/_components/university/Socials';
import OnlineCourses from '~/app/_components/university/OnlineCourses';
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card';
import UniversityMap from '~/app/_components/university/UniversityMap';
import UniversityDetailsSkeleton from '~/app/_components/university/UniversityDetailsSkeleton';
import { useUniversityDetail } from '~/app/hooks/useUniversityDetail';
import { useLocale } from 'next-intl';


const UniversityDetails = () => {
    // const { id } = useParams();

    const language = useLocale();
    const searchParams = useSearchParams();
    const name = searchParams.get('name') || '';
    const rank = Number(searchParams.get('rank') || 99);
    const { data: university, isLoading } = useUniversityDetail(name, language);
    if (isLoading) {
        return <UniversityDetailsSkeleton />;
    }
    if (university == undefined) {
        return <UniversityDetailsSkeleton />;
    }
    // For now, we'll use the mock data regardless of the id.
    // In a real app, you'd fetch data based on the id.
    // const university = universityDetailsMock;
    const establishedYear = university.inception;

    const hasNews = university.news && university.news.length > 0;
    const hasSocials = university.socials && university.socials.length > 0;
    console.log(university.logo);
    return (
        <div className="p-6 bg-background">
            <div className="max-w-7xl mx-auto space-y-4">
                <div className="animate-fade-in">
                    <UniversityHeader
                        logo={university.logo}
                        name={university.name}
                        rank={rank}
                        links={university.links}
                        establishedYear={establishedYear}
                    />
                </div>

                {university.description && (
                    <Card className="animate-fade-in" style={{ animationDelay: '100ms' }}>
                        {/* <CardHeader>
                            <CardTitle className="font-serif">About {university.name}</CardTitle>
                        </CardHeader> */}
                        <CardContent>
                            <UniversityDescription description={university.description} />
                        </CardContent>
                    </Card>
                )}

                {university.infoBox && university.infoBox.length > 0 && (
                    <Card className="animate-fade-in" style={{ animationDelay: '200ms' }}>
                        {/* <CardHeader>
                            <CardTitle className="font-serif">Information</CardTitle>
                        </CardHeader> */}
                        <CardContent>
                            <InfoBox info={university.infoBox} />
                        </CardContent>
                    </Card>
                )}


                <div className="grid grid-cols-2 lg:grid-cols-2 sm:grid-cols-1 gap-4 lg:h-150 mb-20">
                    <div className="grid-cols-1 lg:col-span-1 space-y-8">
                        {university.location && university.location.lat && university.location.lon && (
                            <Card className="animate-fade-in h-full" style={{ animationDelay: '400ms' }}>
                                <CardHeader>
                                    <CardTitle className="font-serif">Location</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <UniversityMap lat={university.location.lat} lon={university.location.lon} />
                                </CardContent>
                            </Card>
                        )}
                    </div>
                    <div className="grid-cols-1 lg:col-span-1 space-y-8">
                        {university.campusPhotos && university.campusPhotos.length > 0 && (
                            <Card className="animate-fade-in " style={{ animationDelay: '300ms' }}>
                                <CardHeader>
                                    <CardTitle className="font-serif">Campus Life</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <CampusPhotos photos={university.campusPhotos} />
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>

                {
                    university.famousAlumni && university.famousAlumni.length > 0 && (
                        <Card className="animate-fade-in" style={{ animationDelay: '500ms' }}>
                            <CardHeader>
                                <CardTitle className="font-serif">Famous Alumni</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <FamousAlumni alumni={university.famousAlumni} />
                            </CardContent>
                        </Card>
                    )
                }

                {
                    (hasNews || hasSocials) && (
                        <div className="grid grid-cols-1 lg:grid-cols-6 gap-8 animate-fade-in" style={{ animationDelay: '600ms' }}>
                            {hasNews && (
                                <div className={!hasSocials ? "lg:col-span-6" : "lg:col-span-4"}>
                                    <News news={university.news} />
                                </div>
                            )}
                            {hasSocials && (
                                <div className={!hasNews ? "lg:col-span-6" : "lg:col-span-2"}>
                                    <Socials socials={university.socials} />
                                </div>
                            )}
                        </div>
                    )
                }

                {
                    university.onlineCourses && university.onlineCourses.length > 0 && (
                        <Card className="animate-fade-in" style={{ animationDelay: '700ms' }}>
                            <CardHeader>
                                <CardTitle className="font-serif">Online Courses</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <OnlineCourses courses={university.onlineCourses} />
                            </CardContent>
                        </Card>
                    )
                }

            </div >
        </div >
    );
};

export default UniversityDetails;
