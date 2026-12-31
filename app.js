const SUPABASE_URL = "https://dqwyvepccnopjyeifwle.supabase.co/rest/v1/";
const SUPABASE_KEY = "sb_publishable_Co-UR_XzLB3jtgAPOnUZ3A_GM0YVaLh";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

let currentUser = null;

async function initializeApp() {
  const { data, error } = await supabaseClient.auth.getSession();

  if (error) {
    console.error(error);
    return;
  }

  if (data.session) {
    currentUser = data.session.user;
  } else {
    const { data: loginData, error: loginError } =
      await supabaseClient.auth.signInAnonymously();

    if (loginError) {
      console.error(loginError);
      alert("ログインに失敗しました");
      return;
    }

    currentUser = loginData.user;
  }

  console.log("ログイン成功:", currentUser.id);
}

initializeApp();
