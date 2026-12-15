import type { Props } from "../../App";
import "./About.css";

export default function About({ data }: Props) {
  const age = data.siteData?.birth
    ? new Date().getFullYear() - data.siteData.birth
    : "unknown";

  return (
    <section id="about">
      <h1 className="sectionTitle">ABOUT ME</h1>
      <h3>
        I'm {data.userData?.login.toUpperCase()}, an {age}-year-old Full-Stack
        Developer with a strong interest in technology and cybersecurity. I
        build web applications, explore computer systems, and continuously
        develop my skills in cybersecurity. My interest in technology started at
        the age of 13, driven by curiosity about how games and computers work.
        What began as a simple curiosity gradually grew into a passion for
        software development, networking, and cybersecurity. I'm always looking
        to learn, improve, and take on new challenges.
      </h3>
      <p>
        BTW I made this website with 0 use of AI <br /> Big Shoutout to{" "}
        <a href="https://stackoverflow.com" target="_blank">
          StackOverflow
        </a>
      </p>
    </section>
  );
}
