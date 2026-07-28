import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation } from "swiper/modules";

import digitalIndiaLogo from "../../assets/images/public/slider/digital-india.png";
import makeInIndiaLogo from "../../assets/images/public/slider/makeinindia.png";
import nationalPortalLogo from "../../assets/images/public/slider/india-gov.png";
import goiDirectoryLogo from "../../assets/images/public/slider/goidirectory.png";
import dataGovLogo from "../../assets/images/public/slider/data-gov.png";
import mygovLogo from "../../assets/images/public/slider/mygov.png";

import "swiper/css";
import "swiper/css/navigation";
import { memo } from "react";


const links = [
    {
        title: "Digital India",
        image: digitalIndiaLogo,
        url: "https://digitalindia.gov.in",
    },
    {
        title: "Make in India",
        image: makeInIndiaLogo,
        url: "https://www.makeinindia.com",
    },
    {
        title: "National Portal of India",
        image: nationalPortalLogo,
        url: "https://www.india.gov.in",
    },
    {
        title: "GOI Web Directory",
        image: goiDirectoryLogo,
        url: "https://goidirectory.gov.in",
    },
    {
        title: "Data.gov.in",
        image: dataGovLogo,
        url: "https://data.gov.in",
    },
    {
        title: "MyGov",
        image: mygovLogo,
        url: "https://www.mygov.in",
    },
];


const GovernmentLinksSlider = () => {

    return (

        <section
            className="
                bg-white
                dark:bg-slate-950
                py-10
            "
        >

            <div className="mx-auto max-w-7xl px-4">


                <Swiper

                    modules={[Autoplay, Navigation]}

                    navigation={{
                        nextEl: ".swiper-button-next-custom",
                        prevEl: ".swiper-button-prev-custom",
                    }}

                    loop

                    autoplay={{
                        delay:2500,
                        disableOnInteraction:false,
                    }}

                    spaceBetween={20}

                    breakpoints={{
                        320:{
                            slidesPerView:2,
                        },
                        640:{
                            slidesPerView:3,
                        },
                        768:{
                            slidesPerView:4,
                        },
                        1024:{
                            slidesPerView:5,
                        },
                        1280:{
                            slidesPerView:6,
                        },
                    }}

                    className="government-slider"

                >


                    {links.map((item)=>(

                        <SwiperSlide key={item.title}>

                            <a
                                href={item.url}
                                target="_blank"
                                rel="noopener noreferrer"

                                className="
                                    group
                                    flex
                                    h-30
                                    items-center
                                    justify-center

                                    rounded-xl

                                    border
                                    border-slate-300
                                    dark:border-slate-700

                                    bg-white
                                    dark:bg-slate-900

                                    p-3

                                    shadow-sm

                                    transition-all
                                    duration-300

                                    hover:-translate-y-1

                                    hover:border-blue-700
                                    dark:hover:border-blue-400

                                    hover:shadow-lg
                                "
                            >


                                <img
                                    src={item.image}
                                    alt={item.title}

                                    className="
                                        max-h-30
                                        w-auto
                                        object-contain

                                        transition-transform
                                        duration-300

                                        group-hover:scale-105
                                    "
                                />


                            </a>


                        </SwiperSlide>

                    ))}



                    {/* Previous Button */}

                    <button

                        className="
                            swiper-button-prev-custom

                            absolute
                            left-0
                            top-1/2
                            z-10

                            flex
                            h-10
                            w-10

                            -translate-y-1/2

                            items-center
                            justify-center

                            rounded-full

                            bg-white/30
                            dark:bg-slate-800/60

                            text-2xl

                            text-slate-700
                            dark:text-white

                            backdrop-blur-md

                            transition

                            hover:bg-white
                            dark:hover:bg-slate-700

                            hover:text-[#0C0662]
                            dark:hover:text-blue-300
                        "
                    >
                        ‹
                    </button>



                    {/* Next Button */}

                    <button

                        className="
                            swiper-button-next-custom

                            absolute
                            right-0
                            top-1/2
                            z-10

                            flex
                            h-10
                            w-10

                            -translate-y-1/2

                            items-center
                            justify-center

                            rounded-full

                            bg-white/30
                            dark:bg-slate-800/60

                            text-2xl

                            text-slate-700
                            dark:text-white

                            backdrop-blur-md

                            transition

                            hover:bg-white
                            dark:hover:bg-slate-700

                            hover:text-[#0C0662]
                            dark:hover:text-blue-300
                        "
                    >
                        ›
                    </button>


                </Swiper>


            </div>
        </section>

    );
};


export default memo(GovernmentLinksSlider);