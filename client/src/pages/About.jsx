
import "../styles/about.css";

function About() {
    return (
        <div className="about-page">
            <section className="about-hero">
                <h1>About CampusConnect</h1>
                <p>
                    A smarter way to connect students, faculty and campus services
                    through one unified digital platform.
                </p>
            </section>

            <section className="about-content">
                <div className="about-card">
                    <h2>Our Purpose</h2>
                    <p>
                        CampusConnect aims to simplify campus activities by
                        bringing important services together in one place.
                    </p>
                </div>

                <div className="about-card">
                    <h2>What We Offer</h2>
                    <ul>
                        <li>Campus complaint management</li>
                        <li>Resource and facility booking</li>
                        <li>Lost and Found reporting</li>
                        <li>Campus event management</li>
                        <li>Campus marketplace</li>
                    </ul>
                </div>

                <div className="about-card">
                    <h2>Our Goal</h2>
                    <p>
                        To make campus communication, coordination and
                        everyday activities easier and more efficient.
                    </p>
                </div>
            </section>
        </div>
    );
}

export default About;
