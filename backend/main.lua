local millennium = require("millennium")

-- Desktop overlay only. Match the audited chunk and the end of its tab loop.
-- Keep the original Settings element and all mapped tabs intact.
return {
    on_load = function() millennium.ready() end,
    on_unload = function() end,
    patches = {
        {
            file = [[chunk~5ad53110ba\.js$]],
            find = [[var e7i=Ya\(e=>\{let\{appid:t\}=e,n=h9\(t\),r=ij\(t\),i=Z5i\(\),\{rTabs:a\}=WBr\(\).{0,420}e\.window==zZ\.Browser.{0,600}\(0,Y\.jsx\)\(a7i,\{app:n,details:r,window:zZ\.Settings]],
            transforms = {
                {
                    match = [[\(0,Y\.jsx\)\(a7i,]],
                    replace = [[(window.PLUGIN_LIST&&#{{self}}?.overlay?.Entry&&typeof W4i==="function"&&typeof b6==="function"?(0,Y.jsx)(#{{self}}.overlay.Entry,{appid:t,Browser:W4i,usePin:b6},"org.overlaychat.poc"):null),(0,Y.jsx)(a7i,]],
                }
            }
        }
    }
}
