import Hero from '../sections/Hero'
import Intro from '../sections/Intro'
import BuildStory from '../sections/BuildStory'
import Services from '../sections/Services'
import FeaturedWork from '../sections/FeaturedWork'
import Experience from '../sections/Experience'
import Skills from '../sections/Skills'
import Process from '../sections/Process'
import Achievements from '../sections/Achievements'
import CTA from '../sections/CTA'

export default function Home({ intro = true }) {
  return (
    <>
      <Hero play={intro} />
      <Intro />
      <BuildStory />
      <Services />
      <FeaturedWork />
      <Experience />
      <Skills />
      <Process />
      <Achievements />
      <CTA />
    </>
  )
}
