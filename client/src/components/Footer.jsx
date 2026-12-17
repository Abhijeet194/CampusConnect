
import "../styles/footer.css";

function Footer() {
    return (
        <footer className="public-footer">
            <div className="footer-content">
                <h3>CampusConnect</h3>
                <p>Connecting students, faculty and campus services in one place.</p>
                <span>
                    © {new Date().getFullYear()} CampusConnect. All Rights Reserved.
                </span>
            </div>
        </footer>
    );
}

export default Footer;
