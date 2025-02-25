drop table if exists user;
create table user(email varchar(64) primary key, 
                  password varchar(64), 
                  firstname varchar(64),
                  familyname varchar(64),
                  gender varchar(16),
                  city varchar(64),
                  country varchar(64));
                
drop table if exists loggedinusers;
create table loggedinusers(email varchar(64) primary key,
                           token text default (lower(hex(randomblob(16)))),
                           foreign key(email) references user(email));
        
drop table if exists messages;
create table messages(sender varchar(64),
                      receiver varchar(64),
                      id text default (lower(hex(randomblob(16)))) primary key,
                      message text varchar(128),
                      foreign key(sender) references user(email),
                      foreign key(receiver) references user(email));