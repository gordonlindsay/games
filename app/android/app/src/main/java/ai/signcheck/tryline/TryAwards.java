package ai.signcheck.tryline;

import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.gms.games.PlayGames;
import com.google.android.gms.tasks.Tasks;
import com.google.android.gms.tasks.Task;
import java.util.ArrayList;
import java.util.List;

@CapacitorPlugin(name="TryAwards")
public class TryAwards extends Plugin {
    @PluginMethod public void sync(PluginCall call) {
        JSArray ids = call.getArray("ids");
        if(ids == null || ids.length()==0) { call.reject("Missing awards"); return; }
        List<String> mapped = new ArrayList<>();
        for(int i=0;i<ids.length();i++) {
            int key=getContext().getResources().getIdentifier("achievement_"+ids.optString(i),"string",getContext().getPackageName());
            if(key==0) { call.resolve(new JSObject().put("setup",true)); return; }
            mapped.add(getContext().getString(key));
        }
        getActivity().runOnUiThread(()->{
            var client=PlayGames.getGamesSignInClient(getActivity());
            client.isAuthenticated().continueWithTask(t -> {
                if(t.isSuccessful() && t.getResult().isAuthenticated()) return t;
                return client.signIn();
            }).addOnSuccessListener(auth -> {
                if(!auth.isAuthenticated()){call.reject("Sign in to Play Games"); return;}
                var awards=PlayGames.getAchievementsClient(getActivity());
                List<Task<Void>> jobs=new ArrayList<>();
                for(String id:mapped) jobs.add(awards.unlockImmediate(id));
                Tasks.whenAll(jobs).addOnCompleteListener(t->call.resolve(new JSObject().put("ok",t.isSuccessful())));
            }).addOnFailureListener(e->call.reject("Play Games unavailable"));
        });
    }
}
