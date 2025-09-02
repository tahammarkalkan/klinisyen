import React, { useState, useEffect, Dispatch, SetStateAction, ChangeEvent, FormEvent } from 'react';
import { createRoot } from 'react-dom/client';

// --- DATA & TYPES ---

type Answer = { question: string; answer: string; score: number };
type AssessmentResult = {
  id: string;
  date: string;
  patientName: string;
  bdi?: { score: number; level: string; answers: Answer[] };
  bai?: { score: number; level: string; answers: Answer[] };
};
type Patient = {
  name: string;
  assessments: AssessmentResult[];
  sessionNotes: string;
};
type PatientsData = Record<string, Patient>;
type User = { username: string };
type UsersData = Record<string, { password: string }>;


const bdiQuestions = [
    { text: "1. Üzüntü", options: ["Kendimi üzüntülü ve sıkıntılı hissetmiyorum.", "Kendimi üzüntülü ve sıkıntılı hissediyorum.", "Hep üzüntülü ve sıkıntılıyım. Bundan kurtulamıyorum.", "O kadar üzüntülü ve sıkıntılıyım ki artık dayanamıyorum."] },
    { text: "2. Geleceğe yönelik kötümserlik", options: ["Gelecek hakkında mutsuz ve karamsar değilim.", "Gelecek hakkında karamsarım.", "Gelecekten beklediğim hiçbir şey yok.", "Geleceğim hakkında umutsuzum ve sanki hiçbir şey düzelmeyecekmiş gibi geliyor."] },
    { text: "3. Geçmişteki başarısızlıklar", options: ["Kendimi başarısız bir insan olarak görmüyorum.", "Çevremdeki birçok kişiden daha çok başarısızlıklarım olmuş gibi hissediyorum.", "Geçmişe baktığımda başarısızlıklarla dolu olduğunu görüyorum.", "Kendimi tümüyle başarısız biri olarak görüyorum."] },
    { text: "4. Zevk alamama", options: ["Birçok şeyden eskisi kadar zevk alıyorum.", "Eskiden olduğu gibi her şeyden hoşlanmıyorum.", "Artık hiçbir şey bana tam anlamıyla zevk vermiyor.", "Her şeyden sıkılıyorum."] },
    { text: "5. Suçluluk duyguları", options: ["Kendimi herhangi bir şekilde suçlu hissetmiyorum.", "Kendimi zaman zaman suçlu hissediyorum.", "Çoğu zaman kendimi suçlu hissediyorum.", "Kendimi her zaman suçlu hissediyorum."] },
    { text: "6. Cezalandırılma duyguları", options: ["Bana cezalandırılmışım gibi gelmiyor.", "Cezalandırılabileceğimi hissediyorum.", "Cezalandırılmayı bekliyorum.", "Cezalandırıldığımı hissediyorum."] },
    { text: "7. Kendinden hoşnut olmama", options: ["Kendimden memnunum.", "Kendi kendimden pek memnun değilim.", "Kendime çok kızıyorum.", "Kendimden nefret ediyorum."] },
    { text: "8. Kendini eleştirme", options: ["Başkalarından daha kötü olduğumu sanmıyorum.", "Zayıf yanlarım veya hatalarım için kendi kendimi eleştiririm.", "Hatalarımdan dolayı ve her zaman kendimi kabahatli bulurum.", "Her aksilik karşısında kendimi hatalı bulurum."] },
    { text: "9. İntihar düşünceleri veya istekleri", options: ["Kendimi öldürmek gibi düşüncelerim yok.", "Zaman zaman kendimi öldürmeyi düşündüğüm olur. Fakat yapmıyorum.", "Kendimi öldürmek isterdim.", "Fırsatını bulsam kendimi öldürürdüm."] },
    { text: "10. Ağlama", options: ["Her zamankinden fazla içimden ağlamak gelmiyor.", "Zaman zaman içimden ağlamak geliyor.", "Çoğu zaman ağlıyorum.", "Eskiden ağlayabilirdim şimdi istesem de ağlayamıyorum."] },
    { text: "11. Huzursuzluk", options: ["Bir zamanlar beni sinirlendiren şeyler şimdi hiç sinirlendirmiyor.", "Eskisine kıyasla daha kolay kızıyor ya da sinirleniyorum.", "Çoğu zaman, oldukça sinirliyim.", "Şimdi hep sinirliyim."] },
    { text: "12. Sosyal geri çekilme", options: ["Başkaları ile görüşmek, konuşmak isteğimi kaybetmedim.", "Başkaları ile eskiden daha az konuşmak, görüşmek istiyorum.", "Başkaları ile konuşma ve görüşme isteğimin çoğunu kaybettim.", "Hiç kimseyle konuşmak görüşmek istemiyorum."] },
    { text: "13. Kararsızlık", options: ["Eskiden olduğu gibi kolay karar verebiliyorum.", "Eskiden olduğu kadar kolay karar veremiyorum.", "Karar verirken eskisine kıyasla çok güçlük çekiyorum.", "Artık hiç karar veremiyorum."] },
    { text: "14. Beden imajında değişiklik", options: ["Aynada kendime baktığımda değişiklik görmüyorum.", "Daha yaşlanmış ve çirkinleşmişim gibi geliyor.", "Görünüşümün çok değiştiğini ve çirkinleştiğimi hissediyorum.", "Kendimi çok çirkin buluyorum."] },
    { text: "15. Çalışma güçlüğü", options: ["Eskisi kadar iyi çalışabiliyorum.", "Bir şeyler yapabilmek için gayret göstermem gerekiyor.", "Herhangi bir şeyi yapabilmek için kendimi çok zorlamam gerekiyor.", "Hiçbir şey yapamıyorum."] },
    { text: "16. Uyku bozukluğu", options: ["Her zamanki gibi iyi uyuyabiliyorum.", "Eskiden olduğu gibi iyi uyuyamıyorum.", "Her zamankinden 1-2 saat daha erken uyanıyorum ve tekrar uyuyamıyorum.", "Her zamankinden çok daha erken uyanıyor ve tekrar uyuyamıyorum."] },
    { text: "17. Yorgunluk", options: ["Her zamankinden daha çabuk yorulmuyorum.", "Her zamankinden daha çabuk yoruluyorum.", "Yaptığım her şey beni yoruyor.", "Kendimi hemen hiçbir şey yapamayacak kadar yorgun hissediyorum."] },
    { text: "18. İştah değişikliği", options: ["İştahım her zamanki gibi.", "İştahım her zamanki kadar iyi değil.", "İştahım çok azaldı.", "Artık hiç iştahım yok."] },
    { text: "19. Kilo kaybı", options: ["Son zamanlarda kilo vermedim.", "İki kilodan fazla kilo verdim.", "Dört kilodan fazla kilo verdim.", "Altı kilodan fazla kilo vermeye çalışıyorum."] },
    { text: "20. Sağlık endişesi", options: ["Sağlığım beni fazla endişelendirmiyor.", "Ağrı, sancı, mide bozukluğu veya kabızlık gibi rahatsızlıklar beni endişelendiriyor.", "Sağlığım beni endişelendirdiği için başka şeyleri düşünmek zorlaşıyor.", "Sağlığım hakkında o kadar endişeliyim ki başka hiçbir şey düşünemiyorum."] },
    { text: "21. Cinsel ilgi kaybı", options: ["Son zamanlarda cinsel konulara olan ilgimde bir değişme fark etmedim.", "Cinsel konularla eskisinden daha az ilgiliyim.", "Cinsel konularla şimdi çok daha az ilgiliyim.", "Cinsel konular olan ilgimi tamamen kaybettim."] }
];

const baiQuestions = [
    { text: "Bedeninizin herhangi bir yerinde uyuşma veya karıncalanma", options: ["Hiç", "Hafif Düzeyde", "Orta Düzeyde", "Ciddi Düzeyde"] },
    { text: "Sıcak/ ateş basmaları", options: ["Hiç", "Hafif Düzeyde", "Orta Düzeyde", "Ciddi Düzeyde"] },
    { text: "Bacaklarda halsizlik, titreme", options: ["Hiç", "Hafif Düzeyde", "Orta Düzeyde", "Ciddi Düzeyde"] },
    { text: "Gevşeyememe", options: ["Hiç", "Hafif Düzeyde", "Orta Düzeyde", "Ciddi Düzeyde"] },
    { text: "Çok kötü şeyler olacak korkusu", options: ["Hiç", "Hafif Düzeyde", "Orta Düzeyde", "Ciddi Düzeyde"] },
    { text: "Baş dönmesi veya sersemlik", options: ["Hiç", "Hafif Düzeyde", "Orta Düzeyde", "Ciddi Düzeyde"] },
    { text: "Kalp çarpıntısı", options: ["Hiç", "Hafif Düzeyde", "Orta Düzeyde", "Ciddi Düzeyde"] },
    { text: "Dengeyi kaybetme duygusu", options: ["Hiç", "Hafif Düzeyde", "Orta Düzeyde", "Ciddi Düzeyde"] },
    { text: "Dehşete kapılma", options: ["Hiç", "Hafif Düzeyde", "Orta Düzeyde", "Ciddi Düzeyde"] },
    { text: "Sinirlilik", options: ["Hiç", "Hafif Düzeyde", "Orta Düzeyde", "Ciddi Düzeyde"] },
    { text: "Boğuluyormuş gibi olma duygusu", options: ["Hiç", "Hafif Düzeyde", "Orta Düzeyde", "Ciddi Düzeyde"] },
    { text: "Ellerde titreme", options: ["Hiç", "Hafif Düzeyde", "Orta Düzeyde", "Ciddi Düzeyde"] },
    { text: "Titreklik", options: ["Hiç", "Hafif Düzeyde", "Orta Düzeyde", "Ciddi Düzeyde"] },
    { text: "Kontrolü kaybetme korkusu", options: ["Hiç", "Hafif Düzeyde", "Orta Düzeyde", "Ciddi Düzeyde"] },
    { text: "Nefes almada güçlük", options: ["Hiç", "Hafif Düzeyde", "Orta Düzeyde", "Ciddi Düzeyde"] },
    { text: "Ölüm korkusu", options: ["Hiç", "Hafif Düzeyde", "Orta Düzeyde", "Ciddi Düzeyde"] },
    { text: "Korkuya kapılma", options: ["Hiç", "Hafif Düzeyde", "Orta Düzeyde", "Ciddi Düzeyde"] },
    { text: "Midede hazımsızlık ya da rahatsızlık hissi", options: ["Hiç", "Hafif Düzeyde", "Orta Düzeyde", "Ciddi Düzeyde"] },
    { text: "Baygınlık", options: ["Hiç", "Hafif Düzeyde", "Orta Düzeyde", "Ciddi Düzeyde"] },
    { text: "Yüzün kızarması", options: ["Hiç", "Hafif Düzeyde", "Orta Düzeyde", "Ciddi Düzeyde"] },
    { text: "Terleme (sıcaklığa bağlı olmayan)", options: ["Hiç", "Hafif Düzeyde", "Orta Düzeyde", "Ciddi Düzeyde"] }
];

// --- HELPERS ---

const getBdiLevel = (score: number): string => {
    if (score <= 13) return "Minimal";
    if (score <= 19) return "Hafif";
    if (score <= 28) return "Orta";
    return "Şiddetli";
};

const getBaiLevel = (score: number): string => {
    if (score <= 9) return "Minimal";
    if (score <= 18) return "Hafif";
    if (score <= 29) return "Orta";
    return "Şiddetli";
};

const getLevelClass = (level: string) => {
    const l = level.toLowerCase();
    if (l.includes("minimal")) return 'level-minimal';
    if (l.includes("hafif")) return 'level-mild';
    if (l.includes("orta")) return 'level-moderate';
    if (l.includes("şiddetli")) return 'level-severe';
    return '';
}

// --- STORAGE ---

// FIX: Changed from generic arrow function to a standard function declaration to avoid parser issues.
function usePersistentState<T>(key: string, initialState: T): [T, Dispatch<SetStateAction<T>>] {
    const [state, setState] = useState<T>(() => {
        try {
            const storedValue = localStorage.getItem(key);
            return storedValue ? JSON.parse(storedValue) : initialState;
        } catch (e: any) { // FIX: Renamed variable to avoid conflict with global 'Error' type.
            console.error("Error reading from local storage", e);
            return initialState;
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem(key, JSON.stringify(state));
        } catch (e: any) { // FIX: Renamed variable to avoid conflict with global 'Error' type.
            console.error("Error writing to local storage", e);
        }
    }, [key, state]);

    return [state, setState];
}

// --- COMPONENTS ---

const LandingPage = ({ setView }: { setView: (v: string) => void }) => {
    return (
        <div className="landing-page">
            <header className="landing-header">
                <div className="brand-logo">Klinisyen</div>
                <div className="button-group">
                    <button className="button button-secondary" onClick={() => setView('login')}>Giriş Yap</button>
                    <button className="button" onClick={() => setView('signup')}>Kayıt Ol</button>
                </div>
            </header>
            <section className="hero-section">
                <div className="hero-content">
                    <h1>Modern Klinik Değerlendirme Çözümleri</h1>
                    <p>Hasta değerlendirmelerinizi kolaylaştırın, verimliliği artırın ve daha iyi sonuçlar elde edin.</p>
                    <button className="button" onClick={() => setView('signup')}>Hemen Başlayın</button>
                </div>
            </section>
            <section className="content-section">
                <h2>Neden Klinisyen?</h2>
                <div className="features-grid">
                    <div className="feature-card">
                        <img src="https://via.placeholder.com/150/5a95f5/ffffff?text=Data" alt="Data" />
                        <h3>Veri Odaklı Kararlar</h3>
                        <p>Beck Depresyon ve Anksiyete envanterleri ile standartlaştırılmış veriler toplayın.</p>
                    </div>
                    <div className="feature-card">
                         <img src="https://via.placeholder.com/150/28a745/ffffff?text=Efficiency" alt="Efficiency" />
                        <h3>Verimli Zaman Yönetimi</h3>
                        <p>Dijital formlar ve otomatik puanlama ile seans hazırlık süresini kısaltın.</p>
                    </div>
                    <div className="feature-card">
                         <img src="https://via.placeholder.com/150/ffc107/ffffff?text=Timeline" alt="Timeline" />
                        <h3>Hasta İlerlemesini İzleyin</h3>
                        <p>Zaman içindeki değerlendirme sonuçlarını görselleştirerek tedavi etkinliğini takip edin.</p>
                    </div>
                </div>
            </section>
        </div>
    );
};


type AuthPageProps = {
    users: UsersData;
    setUsers: (u: UsersData) => void;
    setCurrentUser: (u: User) => void;
    setView: (v: string) => void;
    initialView: 'login' | 'signup';
};
const AuthPage = ({ users, setUsers, setCurrentUser, setView, initialView }: AuthPageProps) => {
    const [authView, setAuthView] = useState<'login' | 'signup'>(initialView);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const handleLogin = (e: FormEvent) => {
        e.preventDefault();
        const user = users[username];
        if (user && user.password === password) {
            setCurrentUser({ username });
            setView('main');
        } else {
            alert('Geçersiz kullanıcı adı veya şifre.');
        }
    };

    const handleSignUp = (e: FormEvent) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            alert('Şifreler eşleşmiyor.');
            return;
        }
        if (users[username]) {
            alert('Bu kullanıcı adı zaten alınmış.');
            return;
        }
        const newUsers = { ...users, [username]: { password } };
        setUsers(newUsers);
        alert('Kayıt başarılı! Lütfen giriş yapın.');
        setAuthView('login');
    };

    return (
        <div className="auth-container">
             <button className="button button-back" onClick={() => setView('landing')}>&larr; Ana Sayfaya Dön</button>
            <div className="card auth-card">
                {authView === 'login' ? (
                    <form onSubmit={handleLogin}>
                        <h2>Giriş Yap</h2>
                        <div className="form-group">
                            <label htmlFor="username">Kullanıcı Adı</label>
                            <input
                                type="text"
                                id="username"
                                className="form-control"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="password">Şifre</label>
                            <input
                                type="password"
                                id="password"
                                className="form-control"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>
                        <button type="submit" className="button" style={{ width: '100%' }}>Giriş Yap</button>
                        <div className="auth-toggle">
                            <button className="button-link" onClick={() => setAuthView('signup')}>Hesabınız yok mu? Kayıt Olun</button>
                        </div>
                    </form>
                ) : (
                    <form onSubmit={handleSignUp}>
                        <h2>Kayıt Ol</h2>
                        <div className="form-group">
                            <label htmlFor="new-username">Kullanıcı Adı</label>
                            <input
                                type="text"
                                id="new-username"
                                className="form-control"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="new-password">Şifre</label>
                            <input
                                type="password"
                                id="new-password"
                                className="form-control"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="confirm-password">Şifreyi Onayla</label>
                            <input
                                type="password"
                                id="confirm-password"
                                className="form-control"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                            />
                        </div>
                        <button type="submit" className="button" style={{ width: '100%' }}>Kayıt Ol</button>
                        <div className="auth-toggle">
                            <button className="button-link" onClick={() => setAuthView('login')}>Zaten bir hesabınız var mı? Giriş Yapın</button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
};

type AppHeaderProps = {
    setView: (view: string) => void;
    currentUser: User;
    onLogout: () => void;
};
const AppHeader = ({ setView, currentUser, onLogout }: AppHeaderProps) => (
    <header className="app-header">
        <div className="header-left">
             <div className="brand-logo">Klinisyen</div>
             <nav className="main-nav">
                <button className="nav-button" onClick={() => setView('main')}>Ana Sayfa</button>
                <button className="nav-button" onClick={() => setView('newAssessment')}>Testler</button>
                <button className="nav-button" onClick={() => setView('history')}>Hasta Geçmişi</button>
                <div className="nav-item-dropdown">
                    <button className="nav-button">Profil</button>
                    <div className="dropdown-menu">
                        <button onClick={() => setView('profileView')}>Profili Görüntüle</button>
                        <button onClick={() => setView('profileEdit')}>Profili Düzenle</button>
                    </div>
                </div>
            </nav>
        </div>
        <div className="header-right">
             <div className="user-info" style={{marginRight: '1rem'}}>
                <span>Hoş geldiniz, <strong>{currentUser.username}</strong></span>
            </div>
            <button className="button button-logout" onClick={onLogout}>Çıkış Yap</button>
        </div>
    </header>
);

type ProfilePageProps = {
    user: User;
    view: 'profileView' | 'profileEdit';
};
const ProfilePage = ({ user, view }: ProfilePageProps) => {
    return (
        <div className="container">
            <div className="card">
                <h2>{view === 'profileView' ? 'Profil Bilgileri' : 'Profili Düzenle'}</h2>
                <p><strong>Kullanıcı Adı:</strong> {user.username}</p>
                {view === 'profileEdit' && (
                    <div className="form-group" style={{marginTop: '2rem'}}>
                        <label>Yeni Şifre</label>
                        <input type="password" className="form-control" placeholder="Yeni şifrenizi girin"/>
                        <button className="button" style={{marginTop: '1rem'}}>Kaydet</button>
                    </div>
                )}
                 <p style={{marginTop: '2rem', color: 'var(--muted-text-color)'}}>Bu özellik şu anda geliştirme aşamasındadır.</p>
            </div>
        </div>
    );
};

type MainDashboardProps = {
    setView: (v: string) => void;
    patientCount: number;
};
const MainDashboard = ({ setView, patientCount }: MainDashboardProps) => {
    return (
        <div className="container dashboard-container">
            <div className="dashboard-header">
                <h2>Kontrol Paneli</h2>
                <p>Klinik değerlendirme aracınıza hoş geldiniz. Buradan başlayabilirsiniz.</p>
            </div>
            <div className="dashboard-grid">
                <div className="card action-card" onClick={() => setView('newAssessment')}>
                    <h3>Yeni Değerlendirme Başlat</h3>
                    <p>Yeni bir hasta için Beck Depresyon ve Anksiyete testlerini başlatın.</p>
                </div>
                <div className="card action-card" onClick={() => setView('history')}>
                    <h3>Hasta Geçmişini Görüntüle</h3>
                    <p>Mevcut hastaların kayıtlarını, notlarını ve geçmiş değerlendirmelerini inceleyin.</p>
                </div>
                <div className="card info-card">
                    <h3>Genel Bakış</h3>
                    <div className="info-stat">
                        <span className="stat-value">{patientCount}</span>
                        <span className="stat-label">Yönetilen Hasta</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

type NewAssessmentPageProps = {
    setView: (v: string) => void;
    setPatientName: (n: string) => void;
    setCurrentResult: (r: AssessmentResult) => void;
};
const NewAssessmentPage = ({ setView, setPatientName, setCurrentResult }: NewAssessmentPageProps) => {
    const [name, setName] = useState('');

    const startNewAssessment = () => {
        if (name.trim()) {
            setPatientName(name.trim());
            setCurrentResult({ 
                id: Date.now().toString(),
                date: new Date().toISOString(),
                patientName: name.trim()
            });
            setView('assessment');
        } else {
            alert("Lütfen hasta adını girin.");
        }
    };

    return (
        <div className="container">
            <div className="card">
                <h2>Yeni Değerlendirme Başlat</h2>
                <p>Yeni bir Beck Depresyon ve Anksiyete Ölçeği değerlendirmesi başlatmak için lütfen hasta adını girin.</p>
                <div className="form-group" style={{marginTop: '1.5rem'}}>
                    <label htmlFor="patientName">Hasta Adı Soyadı</label>
                    <input
                        type="text"
                        id="patientName"
                        className="form-control"
                        value={name}
                        onChange={(e: ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
                        placeholder="Örn: Ahmet Yılmaz"
                    />
                </div>
                <div className="button-group">
                    <button className="button" onClick={startNewAssessment}>Değerlendirmeye Başla</button>
                </div>
            </div>
        </div>
    );
};

type AssessmentFormProps = {
    currentResult: AssessmentResult;
    onComplete: (result: AssessmentResult) => void;
    patientName: string;
};
const AssessmentForm = ({ currentResult, onComplete, patientName }: AssessmentFormProps) => {
    const [currentTest, setCurrentTest] = useState<'BDI' | 'BAI'>(currentResult.bdi ? 'BAI' : 'BDI');
    const [answers, setAnswers] = useState<Record<string, number>>({});
    
    const questions = currentTest === 'BDI' ? bdiQuestions : baiQuestions;
    
    const handleAnswerChange = (qIndex: number, aIndex: number) => {
        setAnswers(prev => ({ ...prev, [qIndex]: aIndex }));
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (Object.keys(answers).length !== questions.length) {
            alert("Lütfen tüm soruları yanıtlayın.");
            return;
        }

        const answeredQuestions = questions.map((q, i) => ({
            question: q.text,
            answer: q.options[answers[i]],
            score: answers[i]
        }));
        const totalScore = answeredQuestions.reduce((sum, a) => sum + a.score, 0);

        let updatedResult = { ...currentResult };

        if (currentTest === 'BDI') {
            updatedResult.bdi = { score: totalScore, level: getBdiLevel(totalScore), answers: answeredQuestions };
            if (totalScore >= 14) {
                setCurrentTest('BAI');
                setAnswers({});
            } else {
                onComplete(updatedResult);
            }
        } else {
            updatedResult.bai = { score: totalScore, level: getBaiLevel(totalScore), answers: answeredQuestions };
            onComplete(updatedResult);
        }
    };

    return (
        <div className="container">
            <form onSubmit={handleSubmit} className="assessment-form">
                <div className="card">
                    <h2>{currentTest === 'BDI' ? 'Beck Depresyon Ölçeği (BDÖ)' : 'Beck Anksiyete Ölçeği (BAÖ)'}</h2>
                    <p>Hasta: <strong>{patientName}</strong></p>
                    <p style={{marginBottom: '2rem'}}>Lütfen BUGÜN DAHİL GEÇEN HAFTA içinde kendinizi nasıl hissettiğinizi en iyi anlatan cümleyi seçiniz.</p>

                    {questions.map((q, qIndex) => (
                        <div key={qIndex} className="question-card">
                            <p>{q.text}</p>
                            <div className="options-group">
                                {q.options.map((opt, aIndex) => (
                                    <label key={aIndex} className="option-label">
                                        <input
                                            type="radio"
                                            name={`question-${qIndex}`}
                                            required
                                            onChange={() => handleAnswerChange(qIndex, aIndex)}
                                        />
                                        <span>{opt}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    ))}

                    <div className="button-group">
                        <button type="submit" className="button">
                            {currentTest === 'BDI' && getBdiLevel(Object.values(answers).reduce((a,b)=>a+b,0)) !== 'Minimal' ? 'Anksiyete Testine Geç' : 'Değerlendirmeyi Tamamla'}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
};

type ResultsReportProps = {
    result: AssessmentResult;
};
const ResultsReport = ({ result }: ResultsReportProps) => {
    return (
        <div className="report-view">
            <header className="report-header">
                <h1>Klinik Değerlendirme Raporu</h1>
                <p>Hasta: <strong>{result.patientName}</strong></p>
                <p>Tarih: {new Date(result.date).toLocaleDateString('tr-TR')}</p>
            </header>

            {result.bdi && (
                <section className="report-section">
                    <h3>Beck Depresyon Ölçeği (BDÖ) Sonuçları</h3>
                    <div className="score-grid">
                        <div className="score-card">
                            <h4>Toplam Puan</h4>
                            <div className="score-value">{result.bdi.score}</div>
                            <div className={`score-level ${getLevelClass(result.bdi.level)}`}>{result.bdi.level} Depresyon</div>
                        </div>
                    </div>
                    <h4>Yanıtlar</h4>
                    <table className="answers-table">
                        <thead><tr><th>Soru</th><th>Yanıt (Puan)</th></tr></thead>
                        <tbody>
                            {result.bdi.answers.map((a, i) => (
                                <tr key={i}>
                                    <td>{a.question}</td>
                                    <td>{a.answer} ({a.score})</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </section>
            )}

            {result.bai && (
                 <section className="report-section">
                    <h3>Beck Anksiyete Ölçeği (BAÖ) Sonuçları</h3>
                    <div className="score-grid">
                        <div className="score-card">
                            <h4>Toplam Puan</h4>
                            <div className="score-value">{result.bai.score}</div>
                            <div className={`score-level ${getLevelClass(result.bai.level)}`}>{result.bai.level} Anksiyete</div>
                        </div>
                    </div>
                    <h4>Yanıtlar</h4>
                    <table className="answers-table">
                        <thead><tr><th>Soru</th><th>Yanıt (Puan)</th></tr></thead>
                        <tbody>
                            {result.bai.answers.map((a, i) => (
                                <tr key={i}>
                                    <td>{a.question}</td>
                                    <td>{a.answer} ({a.score})</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </section>
            )}
        </div>
    );
};

type ResultsPageProps = {
    result: AssessmentResult;
    setView: (v: string) => void;
    saveResult: () => void;
};
const ResultsPage = ({ result, setView, saveResult }: ResultsPageProps) => {

    const handleSave = () => {
        saveResult();
        alert("Sonuçlar hasta geçmişine kaydedildi.");
        setView('history');
    };
    
    const handlePrint = () => {
        window.print();
    };

    const handleShare = async () => {
        const shareData = {
            title: `Klinik Değerlendirme Raporu: ${result.patientName}`,
            text: `İşte ${result.patientName} için ${new Date(result.date).toLocaleDateString()} tarihli klinik değerlendirme sonuçları. BDI Puanı: ${result.bdi?.score ?? 'N/A'}, BAI Puanı: ${result.bai?.score ?? 'N/A'}.`,
            url: window.location.href
        };
        try {
            if (navigator.share) {
                await navigator.share(shareData);
            } else {
                 const emailBody = encodeURIComponent(shareData.text.replace(/\n/g, '%0D%0A'));
                 window.location.href = `mailto:?subject=${encodeURIComponent(shareData.title)}&body=${emailBody}`;
            }
        } catch (e: any) { // FIX: Renamed variable to avoid conflict with global 'Error' type.
            console.error("Share failed:", e);
        }
    };

    return (
        <div className="container">
            <div className="card">
                <ResultsReport result={result} />
                <div className="button-group">
                    <button className="button" onClick={handleSave}>Sonuçları Kaydet ve Geçmişe Git</button>
                    <button className="button button-secondary" onClick={handlePrint}>PDF Olarak İndir</button>
                    <button className="button button-secondary" onClick={handleShare}>Paylaş</button>
                </div>
            </div>
        </div>
    );
};

type PatientHistoryProps = {
    patients: PatientsData;
    setPatients: (p: PatientsData) => void;
    setView: (v: string) => void;
};
const PatientHistory = ({ patients, setPatients, setView }: PatientHistoryProps) => {
    const [selectedPatient, setSelectedPatient] = useState<string | null>(Object.keys(patients)[0] || null);
    const [selectedAssessment, setSelectedAssessment] = useState<AssessmentResult | null>(null);

    const patient = selectedPatient ? patients[selectedPatient] : null;

    useEffect(() => {
        if (patient && patient.assessments.length > 0) {
            setSelectedAssessment(patient.assessments[patient.assessments.length - 1]);
        } else {
            setSelectedAssessment(null);
        }
    }, [selectedPatient, patients, patient]);

    const handleNotesChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
        if (!selectedPatient) return;
        const updatedPatients = { ...patients };
        updatedPatients[selectedPatient].sessionNotes = e.target.value;
        setPatients(updatedPatients);
    };
    
    const TimelineChart = () => {
        if (!patient || patient.assessments.length < 2) {
            return <p>Zaman çizelgesi grafiği için en az 2 değerlendirme gereklidir.</p>;
        }
        return <div className="timeline-chart">
            <h4>Değerlendirme Puanları Zaman Çizelgesi</h4>
            <ul>
                {patient.assessments.map(a => (
                    <li key={a.id}>
                        {new Date(a.date).toLocaleDateString()}: 
                        {a.bdi && ` BDÖ: ${a.bdi.score}`}
                        {a.bai && ` / BAÖ: ${a.bai.score}`}
                    </li>
                ))}
            </ul>
        </div>
    };

    return (
        <div className="container">
            <div className="history-layout">
                <aside className="patient-list">
                    <h3>Hastalar</h3>
                    {Object.keys(patients).length > 0 ? Object.keys(patients).map(name => (
                        <div 
                            key={name}
                            className={`patient-list-item ${selectedPatient === name ? 'active' : ''}`}
                            onClick={() => setSelectedPatient(name)}
                        >
                            {name}
                        </div>
                    )) : <p>Henüz hasta kaydı yok.</p>}
                </aside>
                <main className="patient-detail">
                    {patient ? (
                        <>
                            <h2>{patient.name} - Hasta Detayları</h2>
                            <div className="card">
                                <h3>Değerlendirme Geçmişi</h3>
                                {patient.assessments.map(ass => (
                                    <button 
                                        key={ass.id} 
                                        onClick={() => setSelectedAssessment(ass)}
                                        className="button button-secondary"
                                        style={{marginRight: '10px', marginBottom: '10px'}}
                                    >
                                        {new Date(ass.date).toLocaleDateString('tr-TR')}
                                    </button>
                                ))}
                                {selectedAssessment && <ResultsReport result={selectedAssessment} />}
                            </div>
                            <div className="card">
                                <TimelineChart />
                            </div>
                            <div className="card session-notes">
                                <h3>Seans Notları</h3>
                                <div className="form-group">
                                    <textarea 
                                        className="form-control"
                                        value={patient.sessionNotes}
                                        onChange={handleNotesChange}
                                        placeholder="Klinisyen için seans notları..."
                                    />
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="card">
                            <h2>Hasta Geçmişi</h2>
                            <p>Görüntülemek için lütfen bir hasta seçin veya yeni bir değerlendirme başlatın.</p>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};

const App = () => {
    const [view, setView] = useState('landing');
    const [patientName, setPatientName] = useState('');
    const [currentResult, setCurrentResult] = useState<AssessmentResult | null>(null);
    const [patients, setPatients] = usePersistentState<PatientsData>('clinical-tool-patients', {});
    const [users, setUsers] = usePersistentState<UsersData>('clinical-tool-users', {});
    const [currentUser, setCurrentUser] = usePersistentState<User | null>('clinical-tool-currentUser', null);

    useEffect(() => {
        if (view === 'login' || view === 'signup') {
            document.body.classList.add('auth-active');
        } else {
            document.body.classList.remove('auth-active');
        }
    }, [view]);

    const handleAssessmentComplete = (result: AssessmentResult) => {
        setCurrentResult(result);
        setView('results');
    };
    
    const handleLogout = () => {
        setCurrentUser(null);
        setView('landing');
    };

    const saveCurrentResult = () => {
        if (!currentResult) return;
        const name = currentResult.patientName;
        const updatedPatients = { ...patients };

        if (!updatedPatients[name]) {
            updatedPatients[name] = { name, assessments: [], sessionNotes: '' };
        }
        const existingAssessmentIndex = updatedPatients[name].assessments.findIndex(a => a.id === currentResult.id);
        if (existingAssessmentIndex > -1) {
            updatedPatients[name].assessments[existingAssessmentIndex] = currentResult;
        } else {
            updatedPatients[name].assessments.push(currentResult);
        }
        updatedPatients[name].assessments.sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        
        setPatients(updatedPatients);
    };

    if (!currentUser) {
        switch (view) {
            case 'login':
                return <AuthPage users={users} setUsers={setUsers} setCurrentUser={setCurrentUser} setView={setView} initialView="login" />;
            case 'signup':
                return <AuthPage users={users} setUsers={setUsers} setCurrentUser={setCurrentUser} setView={setView} initialView="signup" />;
            case 'landing':
            default:
                return <LandingPage setView={setView} />;
        }
    }

    const renderAuthenticatedView = () => {
        switch (view) {
            case 'newAssessment':
                return <NewAssessmentPage setView={setView} setPatientName={setPatientName} setCurrentResult={setCurrentResult} />;
            case 'assessment':
                return currentResult && <AssessmentForm currentResult={currentResult} patientName={patientName} onComplete={handleAssessmentComplete} />;
            case 'results':
                return currentResult && <ResultsPage result={currentResult} setView={setView} saveResult={saveCurrentResult} />;
            case 'history':
                return <PatientHistory patients={patients} setPatients={setPatients} setView={setView} />;
            case 'profileView':
            case 'profileEdit':
                return <ProfilePage user={currentUser} view={view as 'profileView' | 'profileEdit'} />;
            case 'main':
            default:
                return <MainDashboard setView={setView} patientCount={Object.keys(patients).length} />;
        }
    };
    
    return (
        <>
            <AppHeader setView={setView} currentUser={currentUser} onLogout={handleLogout} />
            <main className="main-content">
                {renderAuthenticatedView()}
            </main>
        </>
    );
};

const container = document.getElementById('root');
const root = createRoot(container!);
root.render(<App />);
