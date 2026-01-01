
'use client'
import React, { useState, useEffect } from 'react';

import { useParams, useSearchParams } from "next/navigation";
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
import BaiduUniversityMap from '~/app/_components/university/UniversityMapBaidu';
import UniversityDetailsSkeleton from '~/app/_components/university/UniversityDetailsSkeleton';
import { useUniversityDetail } from '~/app/hooks/useUniversityDetail';
import { useLocale, useTranslations } from 'next-intl';
import Script from 'next/script';
import DisciplineStats from '~/app/_components/university/DisciplineStats';
import ScoreLineTable from '~/app/_components/university/ScoreLineTable';
import UsNcesDataPannel from '~/app/_components/university/UsNcesDataPannel';
import UsCampusSafety from '~/app/_components/university/UsCampusSafety';


const UniversityDetails = () => {
    const t = useTranslations();
    const language = useLocale();
    const params = useParams();
    // console.log("id", params.id);

    const searchParams = useSearchParams();
    const { data: university, isLoading } = useUniversityDetail(params.id as string, language);
    const rank = Number(university?.globalRank || searchParams.get('rank') || 99);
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


                <div className="grid grid-cols-2 lg:grid-cols-2 sm:grid-cols-1 gap-4 lg:h-150 mb-10">
                    <div className="grid-cols-1 lg:col-span-1 space-y-8">
                        {university.location && university.location.lat && university.location.lon && (
                            <Card className="animate-fade-in h-full" style={{ animationDelay: '400ms' }}>
                                <CardHeader>
                                    <CardTitle className="font-serif">{t('location')}</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    {university.location.alpha2 === "CN" ?
                                        <BaiduUniversityMap lat={university.location.lat} lon={university.location.lon} />
                                        : <UniversityMap lat={university.location.lat} lon={university.location.lon} />
                                    }
                                </CardContent>
                            </Card>
                        )}
                    </div>
                    <div className="grid-cols-1 lg:col-span-1 space-y-8">
                        {university.campusPhotos && university.campusPhotos.length > 0 && (
                            <Card className="animate-fade-in " style={{ animationDelay: '300ms' }}>
                                <CardHeader>
                                    <CardTitle className="font-serif">{t('campus-life')}</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <CampusPhotos photos={university.campusPhotos} />
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>

                {university.nces && <UsNcesDataPannel data={university.nces} />}



                {/* <div className="grid grid-cols-2 lg:grid-cols-2 lg:h-80 gap-4 sm:grid-cols-1 sm:h-160"> */}
                {university.provinceScoreZh && university.disciplineStatsZh && <div className="grid grid-cols-2 lg:grid-cols-2 lg:h-80 gap-4 sm:grid-cols-1 sm:h-160 mt-5 mb-10">
                    {
                        university.disciplineStatsZh && (
                            <Card className="grid-cols-1 lg:col-span-1 space-y-8 animate-fade-in h-full " style={{ animationDelay: '300ms' }}>
                                <CardHeader className='m-0'>
                                    <CardTitle className="font-serif">{t('disciplineStats.title')}</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <DisciplineStats data={university.disciplineStatsZh} />
                                </CardContent>
                            </Card>
                        )}
                    {university.provinceScoreZh && (

                        <div className="grid-cols-1 lg:col-span-1">

                            <Card className="animate-fade-in h-full" style={{ animationDelay: '300ms' }}>
                                <CardHeader className='m-0'>
                                    <CardTitle className="font-serif">{t('score-line')}</CardTitle>
                                </CardHeader>
                                <CardContent className='h-60'>
                                    <ScoreLineTable data={university.provinceScoreZh} />
                                </CardContent>
                            </Card>
                        </div>
                    )}
                </div>
                }
                {
                    university.famousAlumni && university.famousAlumni.length > 0 && (
                        <Card className="animate-fade-in" style={{ animationDelay: '500ms' }}>
                            <CardHeader>
                                <CardTitle className="font-serif">{t('famous-alumni')}</CardTitle>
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
                                <CardTitle className="font-serif">{t('online-courses')}</CardTitle>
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
