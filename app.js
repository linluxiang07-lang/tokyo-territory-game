const SUPABASE_URL = "https://dqwyvepccnopjyeifwle.supabase.co/rest/v1/";
const SUPABASE_KEY = "sb_publishable_Co-UR_XzLB3jtgAPOnUZ3A_GM0YVaLh";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

let currentUser = null;

async function initializeApp() {
  try {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error) throw error;

    if (data.session) {
      currentUser = data.session.user;
    } else {
      const { data: loginData, error: loginError } =
        await supabaseClient.auth.signInAnonymously();

      if (loginError) throw loginError;

      currentUser = loginData.user;
    }

    alert("ログイン成功！");
  } catch (error) {
    alert(
      "ログインエラー\n" +
      (error.message || JSON.stringify(error))
    );
  }
}

initializeApp();
