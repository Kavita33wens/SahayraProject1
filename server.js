var express = require("express");
var path = require("path");
require("dotenv").config();

var mysql = require("mysql2");

var app = express();


app.use(express.static(path.join(__dirname, "public")));


app.listen(2007, function () {
    console.log("Server Started");

});

//================ MySQL ====================
// mysql.createConnection({
//     host: process.env.DB_HOST,
//     user: process.env.DB_USER,
//     password: process.env.DB_PASSWORD,
//     database: process.env.DB_DATABASE
// });  // ye sb likhne ki jrurat nhi hai agr url hi likhden toh kyunki url mein sb kuch ajata hai 
var url = process.env.AIVEN_URL;


let mysqlCon=mysql.createConnection(url);

mysqlCon.connect(function(err){
    if(err==null)
        console.log("Db connected Successfully");
    else 
        console.log("Db connection failed"+ err.message);
})

app.get("/signup-process",function(req,resp)
{
    let email=req.query.txtEmail;
    let pwd=req.query.txtPwd;
    let utype=req.query.utype;

    mysqlCon.query(
        "insert into userspro values(?,?,?,current_date(),1)",[email,pwd,utype],function(err){
            if(err==null)
                resp.send("User Registered Successfully");
            else
                resp.send(err.message);
        }
    );
});
app.get("/login-process",function(req,resp)
{
    let email=req.query.txtEmail2;
    let pwd=req.query.txtPwd2;

    mysqlCon.query(
        "select * from userspro where email=? and pwd=?",[email,pwd],function(err,result)
        {
            if(err==null)
            {
                if(result.length == 1)

                    if(result[0].statuss==1){
                    resp.send(result[0].utype);}
                else
                    resp.send("Id Blocked");
            }
            else
                resp.send(err.message);
        }
    );
});

app.use(express.urlencoded({ extended: true })); 
var fileuploader=require("express-fileupload")
app.use(fileuploader());
var cloudinary =require("cloudinary").v2;
var mysql=require("mysql2");//yhn se shuru table me store krane wala 


cloudinary.config({ 
            cloud_name:process.env.CLOUD_NAME, //process=global obj, env=local object
            api_key:process.env.API_KEY, 
            api_secret: process.env.API_SECRET // Click 'View API Keys' above to copy your API secret
        })
        //------mysql-------------//
       
        var url=process.env.AIVEN_URL;
        
        mysqlCon.connect(function(err){
                if(err==null)
                      console.log("Connected Successssfullllyyyyy") ;
                else
                        console.log(err.message);
        })
app.post("/donar-process",async function(req,resp)
{
   //file uploading
   console.log(req.body);
 console.log(req.files);
   
   let acardUrl = "nopic.jpg";
   let profileUrl = "nopic.jpg";
   if(req.files!=null){
//==============profile pic==============

  
   if(req.files && req.files.acardpic)
{
    let fileName = req.files.acardpic.name;
    let fullPath = __dirname + "/public/uploads/" + fileName;

    await req.files.acardpic.mv(fullPath);

    let result = await cloudinary.uploader.upload(fullPath);
    acardUrl = result.secure_url;
    
}
//=================acard pic===================
if(req.files && req.files.profilepic)
{
    let fileName = req.files.profilepic.name;
    let fullPath = __dirname + "/public/uploads/" + fileName;

    await req.files.profilepic.mv(fullPath);

    let result = await cloudinary.uploader.upload(fullPath);
    profileUrl = result.secure_url;
    
} 

    
    
    }
    let emailid=req.body.txtEmail;
    let dname=req.body.txtName;
    let mobile=req.body.txtMobile;
    let address=req.body.txtAddress;
    let city=req.body.txtCity;
      
     mysqlCon.query("insert into dprofiles values(?,?,?,?,?,?,?)",[emailid, dname, mobile, address, city, acardUrl, profileUrl],function(err){
        if(err==null)
            resp.send("Data inserted successfulllllly :)");
        else
            resp.send(err.message);

    })

                        
                        

});

   //------------------file upload wala part khtm-------------------------------

   ///========get-one wala=============
   app.get("/get-one",function(req,resp){
        let email= req.query.emailkuch;
        mysqlCon.query("select * from dprofiles where emailid=?", [email], function(err,resultJsonAry)

        {
            if(err==null){
                resp.send(resultJsonAry);
            }else
                resp.send(err.message);

        }) 
    })

    //----------------------Modify Profile----------------
    app.post("/modify-profile",async function(req,resp)
{
   //file uploading
   console.log(req.body);
 console.log(req.files);
   
   let acardUrl = "nopic.jpg";
   let profileUrl = "nopic.jpg";
   if(req.files!=null){
//==============profile pic==============

  
   if(req.files && req.files.acardpic)
{
    let fileName = req.files.acardpic.name;
    let fullPath = __dirname + "/public/uploads/" + fileName;

    await req.files.acardpic.mv(fullPath);

    let result = await cloudinary.uploader.upload(fullPath);
    acardUrl = result.secure_url;
    
}
//=================acard pic===================
if(req.files && req.files.profilepic)
{
    let fileName = req.files.profilepic.name;
    let fullPath = __dirname + "/public/uploads/" + fileName;

    await req.files.profilepic.mv(fullPath);

    let result = await cloudinary.uploader.upload(fullPath);
    profileUrl = result.secure_url;
    
} 

    
    
    }
    let emailid=req.body.txtEmail;
    let dname=req.body.txtName;
    let mobile=req.body.txtMobile;
    let address=req.body.txtAddress;
    let city=req.body.txtCity;
      
     mysqlCon.query("update dprofiles set dname=?, mobile=?, address=?, city=?, acardpath=?, picpath=? where emailid=?", [dname,mobile, address, city, acardUrl, profileUrl,emailid],function(err){
       
        if(err==null)
            resp.send("Profile Modified successfulllllly :)");
        else
            resp.send(err.message);

    })

                        
                        

});

//-------------------Avail Medicine-------------------------------
app.post("/availmed-process",async function(req,resp)
{
   //file uploading
   console.log(req.body);
 console.log(req.files);
   
   let picurl = "nopic.jpg";
   
   if(req.files!=null){
//==============medcine pic==============

  
   if(req.files && req.files.Medpic)
{
    let fileName = req.files.Medpic.name;
    let fullPath = __dirname + "/public/uploads/" + fileName;

    await req.files.Medpic.mv(fullPath);

    let result = await cloudinary.uploader.upload(fullPath);
    picurl = result.secure_url;
    
}

    
    }

    // console.log(MedUrl);
    let email=req.body.txtEmail;
    let medname=req.body.txtMedName;
    let expDate=req.body.txtExpDate;
    let company=req.body.txtCompany;
    let pack=req.body.txtpack;
    let quantity=req.body.txtQty;
    let otherinfo=req.body.txtOtherinfo;
    // console.log(email);
      
     mysqlCon.query("insert into medicines values(?,?,?,?,?,?,?,?,?)",[null,email, medname, expDate,company,pack,quantity,otherinfo,picurl],function(err){
        if(err==null)
            // resp.send(__dirname+"/public/response.html");
            resp.send("Record inserted successfully");
        else
            resp.send(err.message);

    })

                        
                        

});
//-----------Avail Equipment-----------------------------
app.post("/availequipment", async function (req, resp) {
    //File Uploading
    let pic1Url = "nopic-jpg";
    let pic2Url = "nopic.jpg";
    if (req.files != null) {

        if (req.files && req.files.donpic) {
            let fileName = req.files.donpic.name;
            let fullPath = __dirname + "/public/uploads/" + fileName;

            await req.files.donpic.mv(fullPath);

            // let result=await cloudinary.uploader.upload(fullPath);
            let result = await cloudinary.uploader.upload(fullPath);
            pic1Url = result.secure_url;
        }

        if (req.files && req.files.salpic) {
            let fileName = req.files.salpic.name;
            let fullPath = __dirname + "/public/uploads/" + fileName;

            await req.files.salpic.mv(fullPath);

            //let result=await cloudinary.uploader.upload(fullPath);
            let result = await cloudinary.uploader.upload(fullPath);
            pic2Url = result.secure_url;
        }

    }
    let emailid = req.body.txtEmail;
    let equipment= req.body.txtEquipment;
    let condition = req.body.txtCondition;
    let availmethod = req.body.availmethod;
    let amount = req.body.txtAmount;
    let txtarea = req.body.txtarea;
    if (availmethod == "Donation") {
        amount = 0;
        pic2Url = "nopic.jpg";     // Sale image nahi hogi
    }
    else {
        pic1Url = "nopic.jpg";     // Donation image nahi hogi
    }
    


    mysqlCon.query("insert into equipments values(?,?,?,?,?,?,?,?,?)", [null,emailid, equipment, condition, availmethod, amount, pic1Url, pic2Url,txtarea], function (err) {
        if (err == null)
            resp.send("Data inserted successfully");
        else
            resp.send(err.message);
    })

}); 
//-----------------angular -----------
 app.get("/Admin-users-portal", function (req, resp) {
  var path = __dirname + "/public/admin_usersdash.html";
  resp.sendFile(path);
});




app.get("/fetch-all-users", function (req, resp) {
  //? is called in Parameter
  mysqlCon.query("select * from userspro ", function (err, resultJSONAry) {
    if (err == null) {
      //console.log(resultJSONAry);
      resp.send(resultJSONAry);
    } else resp.send(err.message);
  });
});
app.get("/do-delete-user", function (req, resp) {
  let email = req.query.emailKeyKuch;
  //? is called in Parameter
  mysqlCon.query(
    "delete from userspro where email=?",
    [email],
    function (err, result) {
      if (err == null) {
        if (result.affectedRows == 1)
          resp.send("Record  Deleted Successsfulllyyyy" );
        else resp.send("Invalid Email id");
      } else resp.send(err.message);
    },
  );
});
app.get("/block-user", function (req, resp) {
  mysqlCon.query(
    "update userspro set statuss=0 where email=?",
    [req.query.email],
    function (err, result) {
      resp.send("Blocked");
    },
  );
});

app.get("/unblock-user", function (req, resp) {
  mysqlCon.query(
    "update userspro set statuss=1 where email=?",
    [req.query.email],
    function (err, result) {
      resp.send("Unblocked");
    },
  );
});


//--------------Donors portal=------------
app.get("/donors-portal", function (req, resp) {
  var path = __dirname + "/public/donars.html";
  resp.sendFile(path);
});


app.get("/fetch-all-donors", function (req, resp) {
  //? is called in Parameter
   console.log("Fetch route called");
  mysqlCon.query("select * from dprofiles ", function (err, resultJSONAry) {
    if (err == null) {
      //console.log(resultJSONAry);
      resp.send(resultJSONAry);
    } else resp.send(err.message);
  })
});

//------------Dash-donor wala ------------------------
app.get("/dash-donor", function (req, resp) {
  var path = __dirname + "/public/dash_donor.html";
  resp.sendFile(path);
});


app.get("/do-show-med", function(req, resp)
{
    let email = req.query.emailKuch;

    mysqlCon.query(
        "select * from medicines where email=?",
        [email],
        function(err, resultJSONAry)
        {
            if(err == null)
            {
                console.log(resultJSONAry);
                resp.send(resultJSONAry);
            }
            else
            {
                resp.send(err.message);
            }
        }
    );
});
//-----------------------------------------------------
app.get("/do-delete-med", function(req, resp)
{
    let rid = req.query.rid;

    mysqlCon.query(
        "delete from medicines where rid=?",
        [rid],
        function(err, result)
        {
            if(err == null)
            {
                if(result.affectedRows == 1)
                    resp.send("Medicine Deleted Successfully");
                else
                    resp.send("Invalid RID");
            }
            else
            {
                resp.send(err.message);
            }
        }
    );
});
//---------------------------------------------------------------
app.get("/update-password",function(req,resp){

    let email=req.query.email;
    let oldpwd=req.query.oldpwd;
    let newpwd=req.query.newpwd;

    mysqlCon.query(
    "update userspro set pwd=? where email=? and pwd=?",
    [newpwd,email,oldpwd],

    function(err,result){

        if(err)
        {
            resp.send(err.message);
        }
        else
        {
            if(result.affectedRows==1)
                resp.send("Password Updated Successfully");
            else
                resp.send("Invalid Email or Old Password");
        }

    });

});
////----------------------equip mngwer-----------------
app.get("/do-show-equip",function(req,resp){

    let email=req.query.emailKuch;

    mysqlCon.query(
        "select * from equipments where emailid=?",
        [email],

        function(err,result){

            if(err)
                resp.send(err.message);
            else
                resp.send(result);

        });

});
//--------------------------------------------------------------
app.get("/do-delete-equip",function(req,resp){

    let rid=req.query.rid;

    mysqlCon.query(
        "delete from equipments where rid=?",
        [rid],

        function(err,result){

            if(err)
                resp.send(err.message);
            else
                resp.send("Equipment Deleted Successfully");

        });

});
//------------------All medicines cards page -----------------------------------------------
app.get("/all_medicine", function (req, resp) {
    var path = __dirname + "/public/all_medicine.html";
    resp.sendFile(path);
});
//-------------------------------------------------------
app.get("/fetch-all-med", function (req, resp) {

    mysqlCon.query(
        "select * from medicines",
        function (err, resultJSONAry) {

            if (err == null)
                resp.send(resultJSONAry);
            else
                resp.send(err.message);

        });

});

//----------------------------------------------
app.get("/show-one", function (req, resp) {
    let email = req.query.emailKuch;

    mysqlCon.query(
        "select * from medicines where email=?",
        [email],
        function (err, result) {
            if (err == null)
                resp.send(result);
            else
                resp.send(err.message);
        }
    );
});
//-----------------3 cards wala page dash_admin//-----------------------------

// app.get("/dash_admin", function (req, resp) {
//     resp.sendFile(__dirname + "/public/dash_admin.html");
// });
//-----------------MEDFINDER.HTML wala ----------------------------

// app.get("/Medicine_finder", function (req, resp) {
//     resp.sendFile(__dirname + "/public/medFinder.html");
// });

app.get("/fetch-cities", function (req, resp) {

    mysqlCon.query(
        "select distinct city from dprofiles",

        function (err, result) {

            if (err)
                resp.send(err.message);
            else
                resp.send(result);

        });

});
//-----------------------------------------------
app.get("/fetch-medicines", function (req, resp) {

    let city = req.query.city;

    mysqlCon.query(

        `select distinct medname
         from medicines
         inner join dprofiles
         on medicines.email=dprofiles.emailid
         where city=?`,

        [city],

        function (err, result) {

            if (err)
                resp.send(err.message);
            else
                resp.send(result);

        });

});
//--------------------------------------------------
app.get("/filter-medicine", function (req, resp) {

    let city = req.query.city;
    let medname = req.query.medname;

    mysqlCon.query(

        `select *
         from medicines
         inner join dprofiles
         on medicines.email=dprofiles.emailid
         where city=? and medname=?`,

        [city, medname],

        function (err, result) {

            if (err)
                resp.send(err.message);
            else
                resp.send(result);

        });

});
//-------------------------------------------------------------

app.get("/fetch-one-medicine", function (req, resp) {

    let medname = req.query.medname;
    let email = req.query.email;

    mysqlCon.query(
        `SELECT *
         FROM medicines
         INNER JOIN dprofiles
         ON medicines.email = dprofiles.emailid
         WHERE medicines.medname=? AND medicines.email=?`,
        [medname, email],
        function (err, result) {

            if (err)
                resp.send(err.message);
            else
                resp.send(result);

        });

});
//-----------------Equipment FINDER.HTML wala ----------------------------
// app.get("/Equipment_finder", function (req, resp) {
//     resp.sendFile(__dirname + "/public/equipFinder.html");
// });

app.get("/fetch-cities", function (req, resp) {

    mysqlCon.query(
        "select distinct city from dprofiles",
        function (err, result) {

            if (err)
                resp.send(err.message);
            else
                resp.send(result);

        });

});
app.get("/fetch-equipments", function (req, resp) {

    let city = req.query.city;
    let type = req.query.type;

    mysqlCon.query(

        `select distinct equipment
         from equipments
         inner join dprofiles
         on equipments.emailid=dprofiles.emailid
         where city=? and typee=?`,

        [city, type],

        function (err, result) {

            if (err)
                resp.send(err.message);
            else
                resp.send(result);

        });

});
// app.get("/filter-equipment", function (req, resp) {

//     let city = req.query.city;
//     let type = req.query.type;
//     let equipment = req.query.equipment;


//     mysqlCon.query(
//         `select distinct  equipments.*, 
//         dprofiles.dname,
//         dprofiles.mobile,
//         dprofiles.city,
//         dprofiles.address
//         from equipments
//         inner join dprofiles
//         on equipments.emailid = dprofiles.emailid
//         where dprofiles.city=? 
//         and equipments.typee=? 
//         and equipments.equipment=?`,

//         [city, type, equipment],

//         function (err, result) {

//             if (err) {
//                 console.log(err);
//                 resp.send(err.message);
//             }
//             else {
//                 console.log(result);
//                 resp.send(result);
//             }

//         }
//     );

// });
 app.get("/fetch-one-equipment", function (req, resp) {

    let email = req.query.email;

    mysqlCon.query(
        `
 select equipments.*, 
 dprofiles.dname,
 dprofiles.mobile,
 dprofiles.city,
 dprofiles.address
 from equipments
 inner join dprofiles
 on equipments.emailid=dprofiles.emailid
 where equipments.emailid=?
 `,
        [email],

        function (err, result) {

            if (err)
                resp.send(err.message);
            else
                resp.send(result);

        });

});
app.get("/filter-equipment", function (req, resp) {

    let city = req.query.city;
    let type = req.query.type;
    let equipment = req.query.equipment;

    mysqlCon.query(

        `select *,
CASE
WHEN typee='Donation'
THEN pic1Url
ELSE pic2Url
END as pic

from equipments
inner join dprofiles
on equipments.emailid=dprofiles.emailid

where city=?
and typee=?
and equipment=?`,

        [city, type, equipment],

        function (err, result) {

            if (err)
                resp.send(err.message);
            else
                resp.send(result);

        });

});
//-------------NGO-finder-------------------------
app.post("/ngo-registration", async function (req, resp) {
    //File Uploading
    console.log(req.body);
    console.log(req.files);



    let picUrl = "nopic.jpg";

    if (req.files && req.files.regpic) {
        let fileName = req.files.regpic.name;
        let fullPath = __dirname + "/public/uploads/" + fileName;

        await req.files.regpic.mv(fullPath);

        let result = await cloudinary.uploader.upload(fullPath);

        picUrl = result.secure_url;
    }


    let email = req.body.txtEmail;
    let ngoname = req.body.txtNGOName;
    let regoffice = req.body.txtRegOffice;
    let city = req.body.txtCity;
    let website = req.body.txtWebsite;
    let contactno = req.body.txtContactNumber;
    let since = req.body.txtSince;
    let chairperson = req.body.txtChairPerson;
    let ngoworks = req.body.txtNGOWorks;
    let regno = req.body.txtRegNo;




    mysqlCon.query(
        "insert into ngos values(?,?,?,?,?,?,?,?,?,?,?)",
        [
            email,
            ngoname,
            regoffice,
            city,
            website,
            contactno,
            since,
            chairperson,
            ngoworks,
            regno,
            picUrl
        ],
        function (err) {
            if (err)
                resp.send(err.message);
            else
                resp.send("NGO Registration Successfully");
        }
    );


});
// -----------------ngo----------------


// app.get("/ngo-Finder", function (req, resp) {
//     var path = __dirname + "/public/NGO_finder.html";
//     resp.sendFile(path);
// });

app.get("/fetch-cities", function (req, resp) {

    mysqlCon.query(
        "select distinct city from ngos",

        function (err, result) {

            if (err)
                resp.send(err.message);
            else
                resp.send(result);

        });

});

app.get("/filter-ngos", function (req, resp) {

    let city = req.query.city;

    mysqlCon.query(
        "select * from ngos where city=?",
        [city],

        function (err, result) {

            if (err)
                resp.send(err.message);
            else
                resp.send(result);

        });

});
//Gen Ai

//--------------------------------------------------------


//----------------Gen ai-------------------------------------
// app.get("/Needy-profile", function (req, resp) {
//     var path = __dirname + "/public/needy-profile.html";
//     resp.sendFile(path);
// });

const { GoogleGenerativeAI } = require("@google/generative-ai");
const genAI = new GoogleGenerativeAI("AQ.Ab8RN6Ibj8YuUoE7-86fEdSms_XwvYNb6EmQl763sr8wTzposA");
const model = genAI.getGenerativeModel({ model: "gemini-3.6-flash" });
//======
async function ai_fetchdata_aadhar(imgurl) {
    const myprompt = "Read the text on picture and tell all the information in aadhar card and give output STRICTLY in JSON format {aadhar_number:'',name:'',gender:'',dob:''} and also extract the date in the format which is accepted by sql table for date.Dont give output as string."
    const imageResp = await fetch(imgurl)
        .then((response) => response.arrayBuffer());
    const result = await model.generateContent([
        {
            inlineData: {
                data: Buffer.from(imageResp).toString("base64"),
                mimeType: "image/jpeg",
            },
        },
        myprompt,
    ]);
    console.log(result.response.text())
    const cleaned = result.response.text().replace(/```json|```/g, '').trim();
    const jsonData = JSON.parse(cleaned);
    console.log(jsonData);

    return jsonData
}
async function ai_fetchdata_aadharrear(imgurl) {
    const myprompt = "Read the text on picture and tell all the information in aadhar card and give output STRICTLY in JSON format {address:''}.Dont give output as string."
    const imageResp = await fetch(imgurl)
        .then((response) => response.arrayBuffer());
    const result = await model.generateContent([
        {
            inlineData: {
                data: Buffer.from(imageResp).toString("base64"),
                mimeType: "image/jpeg",
            },
        },
        myprompt,
    ]);
    console.log(result.response.text())
    const cleaned = result.response.text().replace(/```json|```/g, '').trim();
    const jsonData = JSON.parse(cleaned);
    console.log(jsonData);

    return jsonData
}


app.post("/ai-read-pic", async function (req, resp) {
    let jsonResultFromAi;
    let msg = "File not Uploaded";
    let myUrlfront = "nopic.jpg";
    if (req.files != null && req.files.apicf != null) {
        let fileName = req.files.apicf.name;
        let fullPath = __dirname + "/public/uploads/" + fileName;
        await req.files.apicf.mv(fullPath);
        msg = "Uploaded Successfully";

        await cloudinary.uploader.upload(fullPath).then(async function (picUrlResult) {
            myUrlfront = picUrlResult.url;   //will give u the url of ur pic on cloudinary server
            console.log("************")
            console.log(myUrlfront);
            jsonResultFromAi = await ai_fetchdata_aadhar(myUrlfront);
            console.log(jsonResultFromAi);
            //resp.send(jsonResultFromAi);

        });

    }
    let emailid = req.body.txtEmail;
    let mobile = req.body.mobile;
    let fronturl = myUrlfront;
    let needyname = jsonResultFromAi.name;
    let acardno = jsonResultFromAi.aadhar_number;
    let gender = jsonResultFromAi.gender;
    let dob = jsonResultFromAi.dob;
    let jsonResultFromAirear;
    let msgrear = "File not Uploaded";
    let myUrlrear = "nopic.jpg";
    if (req.files != null && req.files.apicr != null) {
        let fileName = req.files.apicr.name;
        let fullPath = __dirname + "/public/uploads/" + fileName;
        await req.files.apicr.mv(fullPath);
        msgrear = "Uploaded Successfully";

        await cloudinary.uploader.upload(fullPath).then(async function (picUrlResult) {
            myUrlrear = picUrlResult.url;   //will give u the url of ur pic on cloudinary server
            console.log("************")
            console.log(myUrlrear);
            jsonResultFromAirear = await ai_fetchdata_aadharrear(myUrlrear);
            console.log(jsonResultFromAirear);
            //resp.send(jsonResultFromAi);

        });

    }
    let rearurl = myUrlrear;
    let address = jsonResultFromAirear.address;

    console.log("Front URL:", fronturl);
    console.log("Front URL Length:", fronturl.length);

    console.log("Rear URL:", rearurl);
    console.log("Rear URL Length:", rearurl.length);

    console.log("Address Length:", address.length);
    //=================
    mysqlCon.query("insert into needys values(?,?,?,?,?,?,?,?,?)", [emailid, mobile, fronturl, rearurl, needyname, acardno, address, gender, dob], function (err) {
        if (err == null) {
            resp.sendFile("inserted successfully ");
        }
        else {
            resp.send(err.message);
        }
    })


})
// //------------------------------------------------------------
// app.get("/Needy-Dashboard", function (req, resp) {
//     var path = __dirname + "/public/needy_dash.html";
//     resp.sendFile(path);
// });
// //-------------------------------------------------------------
// app.get("/NGO-Dashboard", function (req, resp) {
//     var path = __dirname + "/public/ngo_dash.html";
//     resp.sendFile(path);
// });
// //--------------------------------------------------------------