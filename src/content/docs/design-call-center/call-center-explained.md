---
title: "Design a call center: explained"
prev: {"link":"/system-design-interactive/design-call-center/","label":"Design a call center"}
next: {"link":"/system-design-interactive/design-deck-of-cards/","label":"Design a deck of cards"}
---

Your internet stops working, so you call the company. Ben answers, listens to your problem, and says, "I'm sorry, I can't fix this. Let me put you through to my supervisor." A moment later, Carla picks up and already has your call in front of her. Meanwhile, Ben is talking to the next customer.

Somebody had to decide that Ben gets your call, that Carla gets it next, and that Ben shouldn't sit idle afterwards. In this exercise, we write the program that makes those decisions.

This problem is different from the [hash map](/system-design-interactive/design-hash-map/hash-map-explained/) and the [LRU cache](/system-design-interactive/design-lru-cache/lru-cache-explained/). Speed isn't the hard part here. The interviewer wants to see whether you can **divide a real situation into classes, and give each class a clear job**. The Primer's page for this [exercise](/system-design-interactive/design-call-center/) lists the rules and gives an outline of the code, with three methods left empty. This page follows the same rules, builds the complete solution in Java, and explains each decision on the way.

## What are we building?

The call center has three levels of employees, and four things can happen in it.

| What happens | What the program has to do |
|---|---|
| A customer calls. | It finds a free employee, and it starts looking at the lowest level. |
| Nobody is free. | It puts the call in a queue, so that the customer waits. |
| An employee can't solve the problem. | It passes the call to the next level. This is called **escalating** the call. |
| An employee becomes free. | It gives that employee a waiting call, if there is a suitable one. |

Keep this table in mind, because each row will become one method.

## Ask these questions first

These are the questions and answers from the Primer, with the reason why each one matters.

| What you ask | The answer | Why it matters |
|---|---|---|
| What levels of employees are there? | Operator, supervisor and director | The levels are fixed and have an order, so we can list them in the code. |
| Do operators always get the first call? | Yes | Every new call starts at the lowest level. |
| What if no operator is free, or the operator can't handle the call? | It goes to the supervisors. | A call can move up for two different reasons, and we have to support both. |
| What if no supervisor is free, or the supervisor can't handle the call? | It goes to the directors. | The same rule applies again, so one piece of code can serve every level. |
| Can directors handle all calls? | Yes | The call never has to go higher than a director. |
| What if nobody can answer? | The call waits in a queue. | We need a place to keep waiting calls, in the order in which they arrived. |
| Are there VIP customers who go first? | No | A simple queue is enough, and nobody jumps the line. |
| Do we have to check the input? | No, we can assume that it is valid. | We can leave out code that checks for strange values. |

## Step 1: Find the classes

A good way to begin is to describe the situation in one or two sentences and then look at the nouns. "A **call center** has many **employees**. An employee is an **operator**, a **supervisor** or a **director**, and handles one **call** at a time." The nouns are your first list of classes.

Next, decide what each class is responsible for.

| Class | What it knows | What it decides |
|---|---|---|
| `Call` | It knows who is calling, which level it needs, and whether it is waiting, in progress or complete. | It decides nothing. It only keeps its own information correct. |
| `Employee` | It knows its level and the call it is working on. | It decides when a call is finished, or when it has to go higher. |
| `CallCenter` | It knows all the employees and all the waiting calls. | It decides **who gets which call**. |

<figure class="sketch"><div><svg class="diagram" data-original="call-classes" viewBox="0 0 480 290" style="max-width:600px" role="group" aria-label="The CallCenter class knows all employees and keeps the waiting calls. An Employee works on one Call. Operator, Supervisor and Director are three kinds of Employee."><defs><marker id="d-call-classes" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-call-classes-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker><marker id="d-call-classes-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M255 67L204 123" marker-end="url(#d-call-classes-blue)"/><path class="edge c-blue" data-ends="- -" d="M330 67L390 123" marker-end="url(#d-call-classes-blue)"/><path class="edge c-green" data-ends="- -" d="M250 150H356" marker-end="url(#d-call-classes-green)"/><path class="edge dash" data-ends="- -" d="M62 236C62 205 140 208 156 177" marker-end="url(#d-call-classes)"/><path class="edge dash" data-ends="- -" d="M185 236V177" marker-end="url(#d-call-classes)"/><path class="edge dash" data-ends="- -" d="M308 236C308 205 230 208 214 177" marker-end="url(#d-call-classes)"/><g class="box net" data-id="c"><rect x="224" y="16" width="136" height="48" rx="6"/><text x="292" y="46.3" font-size="18" text-anchor="middle"><tspan x="292">CallCenter</tspan></text></g><g class="box app" data-id="e"><rect x="123" y="127" width="124" height="46" rx="6"/><text x="185" y="156.3" font-size="18" text-anchor="middle"><tspan x="185">Employee</tspan></text></g><g class="box user" data-id="k"><rect x="360" y="127" width="90" height="46" rx="6"/><text x="405" y="156.3" font-size="18" text-anchor="middle"><tspan x="405">Call</tspan></text></g><g class="box cache" data-id="o"><rect x="8" y="237" width="108" height="42" rx="6"/><text x="62" y="263.6" font-size="16" text-anchor="middle"><tspan x="62">Operator</tspan></text></g><g class="box cache" data-id="s"><rect x="129" y="237" width="112" height="42" rx="6"/><text x="185" y="263.6" font-size="16" text-anchor="middle"><tspan x="185">Supervisor</tspan></text></g><g class="box cache" data-id="d"><rect x="254" y="237" width="108" height="42" rx="6"/><text x="308" y="263.6" font-size="16" text-anchor="middle"><tspan x="308">Director</tspan></text></g><text x="136" y="80.3" font-size="15" class="small"><tspan x="136">Knows</tspan><tspan x="136" dy="18.0">them all</tspan></text><text x="380" y="80.3" font-size="15" class="small"><tspan x="380">Keeps those</tspan><tspan x="380" dy="18.0">that wait</tspan></text><text x="254" y="141.3" font-size="15" class="small"><tspan x="254">Works on one</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The class that makes the decisions</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>What all employees have in common</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The three kinds of employees</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>What they work on</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>The call center knows them</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>An employee handles a call</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge dash" d="M1 9H27"/><path class="head" d="M24 4L33 9L24 14z"/></svg><span>Is a kind of</span></li></ul></div></figure>

The most important choice is in the last row. An employee never looks for a colleague to take over a call. Ben only tells the call center that he can't solve the problem, and the call center finds the right person. If every employee had to know all the others, a change in the rules would mean a change in many places. With our design, **all the rules about who gets a call are in one class**.

## Step 2: Write down the levels and the states

Some values can only be one of a few fixed choices. In Java, we use an `enum` for them, so that nobody can create a level that doesn't exist.

```java
enum Rank { OPERATOR, SUPERVISOR, DIRECTOR }

enum CallState { READY, IN_PROGRESS, COMPLETE }
```

The order of the ranks matters here. Java can compare the values of an `enum`, and a value that is written earlier counts as lower. We can therefore ask whether a supervisor is high enough for a certain call, and we don't need any extra code for it.

## Step 3: Write the Call

A call begins at the operator level and in the state `READY`, which means that it needs somebody to answer it. After that, only three things can happen to it, and each of them is a small method.

```java
class Call {
    private final String customer;
    private Rank rank = Rank.OPERATOR;
    private CallState state = CallState.READY;
    private Employee employee;

    Call(String customer) {
        this.customer = customer;
    }

    void start(Employee employee) {
        this.employee = employee;
        state = CallState.IN_PROGRESS;
    }

    void moveUpTo(Rank rank) {
        this.rank = rank;
        employee = null;
        state = CallState.READY;
    }

    void finish() {
        state = CallState.COMPLETE;
    }

    Rank getRank() {
        return rank;
    }

    @Override
    public String toString() {
        return customer + ": " + state + (employee == null ? "" : ", " + employee);
    }
}
```

The `rank` of a call is **the lowest level that may answer it**. When a call moves up, we change the rank, and this is how the call center remembers that operators have already tried. If we forgot to change it, the call would go straight back to an operator who can't help.

The fields are `private`, so no other class can change them directly. A call can't be in progress without an employee, for example, because `start` always sets both together.

## Step 4: Write the Employee

Operators, supervisors and directors do almost everything in the same way. They take a call, they work on one call at a time, and they finish it. We write that common part once, in a class called `Employee`.

```java
abstract class Employee {
    private final String name;
    private final Rank rank;
    private CallCenter callCenter;
    private Call call;

    Employee(String name, Rank rank) {
        this.name = name;
        this.rank = rank;
    }

    void join(CallCenter callCenter) {
        this.callCenter = callCenter;
    }

    boolean isFree() {
        return call == null;
    }

    Rank getRank() {
        return rank;
    }

    void takeCall(Call call) {
        this.call = call;
        call.start(this);
    }

    void completeCall() {
        call.finish();
        call = null;
        callCenter.giveNextCallTo(this);
    }

    abstract void escalateCall();

    protected void passCallTo(Rank nextRank) {
        Call passed = call;
        call = null;
        passed.moveUpTo(nextRank);
        callCenter.dispatch(passed);
        callCenter.giveNextCallTo(this);
    }

    @Override
    public String toString() {
        return name;
    }
}
```

An employee is free when `call` is `null`. That's why `completeCall` has to set it back to `null`. If you forget that line, the employee looks busy forever, and after a while nobody in the building answers the phone.

Only one thing is different between the levels, which is where a difficult call goes next. So `escalateCall` is `abstract`, and each level writes its own version.

```java
class Operator extends Employee {
    Operator(String name) {
        super(name, Rank.OPERATOR);
    }

    @Override
    void escalateCall() {
        passCallTo(Rank.SUPERVISOR);
    }
}

class Supervisor extends Employee {
    Supervisor(String name) {
        super(name, Rank.SUPERVISOR);
    }

    @Override
    void escalateCall() {
        passCallTo(Rank.DIRECTOR);
    }
}

class Director extends Employee {
    Director(String name) {
        super(name, Rank.DIRECTOR);
    }

    @Override
    void escalateCall() {
        throw new IllegalStateException("Directors must be able to handle any call");
    }
}
```

Our assumptions say that a director can handle every call. If the program ever asks a director to escalate one, something has gone wrong, so we stop with a clear error.

## Step 5: Write the CallCenter

We now come to the class that makes the decisions. It keeps a list of all the employees and a queue of waiting calls.

```java
private final List<Employee> employees;
private final Queue<Call> waiting = new ArrayDeque<>();

public CallCenter(List<Employee> employees) {
    this.employees = employees;
    for (Employee employee : employees) {
        employee.join(this);
    }
}
```

The `join` call gives each employee a way to reach the call center later, when a call is finished or has to move up.

### Finding somebody for a call

Suppose that a new call comes in while both operators, Asha and Ben, are busy.

<figure class="sketch"><div><svg class="diagram" data-original="call-levels" viewBox="0 0 480 252" style="max-width:600px" role="group" aria-label="A new call arrives. Both operators, Asha and Ben, are busy, so the call goes one level up to the supervisor Carla, who is free. The director Dev is also free but is not needed."><defs><marker id="d-call-levels" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-call-levels-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-red" d="M0 0L10 5L0 10z"/></marker><marker id="d-call-levels-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-red" data-ends="- -" d="M56 115C56 72 120 54 218 54" marker-end="url(#d-call-levels-red)"/><path class="edge c-green" data-ends="- -" d="M105 138H218" marker-end="url(#d-call-levels-green)"/><g class="box user" data-id="n"><rect x="8" y="116" width="96" height="44" rx="6"/><text x="56" y="143.9" font-size="17" text-anchor="middle"><tspan x="56">New call</tspan></text></g><g class="box gone" data-id="a"><rect x="222" y="34" width="100" height="40" rx="6"/><text x="272" y="60.0" font-size="17" text-anchor="middle"><tspan x="272">Asha</tspan></text></g><g class="box gone" data-id="b"><rect x="342" y="34" width="100" height="40" rx="6"/><text x="392" y="60.0" font-size="17" text-anchor="middle"><tspan x="392">Ben</tspan></text></g><g class="box new" data-id="c"><rect x="222" y="118" width="100" height="40" rx="6"/><text x="272" y="143.9" font-size="17" text-anchor="middle"><tspan x="272">Carla</tspan></text></g><g class="box app" data-id="d"><rect x="222" y="202" width="100" height="40" rx="6"/><text x="272" y="227.9" font-size="17" text-anchor="middle"><tspan x="272">Dev</tspan></text></g><text x="222" y="27.3" font-size="15" class="small"><tspan x="222">Operators</tspan></text><text x="222" y="111.3" font-size="15" class="small"><tspan x="222">Supervisor</tspan></text><text x="222" y="195.3" font-size="15" class="small"><tspan x="222">Director</tspan></text><text x="80" y="49.3" font-size="15" class="small"><tspan x="80">1. Both busy</tspan></text><text x="132" y="132.3" font-size="15" class="small"><tspan x="132">2. Free</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The call that needs somebody</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>An employee who is busy</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The employee who takes the call</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>An employee who is free but not needed</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-red" d="M1 9H27"/><path class="head c-red" d="M24 4L33 9L24 14z"/></svg><span>The first try, which finds nobody</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>The second try, which succeeds</span></li></ul></div></figure>

The call center starts at the lowest level that may answer, which is the operators. None of them is free, so it goes one level up and finds Carla. It never has to ask Dev, the director, because Carla can take the call.

```java
public void dispatch(Call call) {
    Employee employee = findFreeEmployee(call.getRank());
    if (employee == null) {
        waiting.add(call);
    } else {
        employee.takeCall(call);
    }
}

private Employee findFreeEmployee(Rank lowest) {
    for (Rank rank : Rank.values()) {
        if (rank.compareTo(lowest) < 0) {
            continue;
        }
        for (Employee employee : employees) {
            if (employee.getRank() == rank && employee.isFree()) {
                return employee;
            }
        }
    }
    return null;
}
```

`Rank.values()` gives us the levels from the lowest to the highest. The first check skips the levels that are too low for this call. If nobody is free at any level, the call joins the end of the queue.

Notice that `dispatch` doesn't care **why** a call needs somebody. It works for a new call, and it works in the same way for a call that was escalated.

### Passing a call to the next level

If a supervisor is free when Ben can't solve a problem, the supervisor simply takes over the call. The busy moments are more interesting. Suppose that Ben can't help Maya, that Carla and Dev are both on the phone, and that another customer, Noah, is already waiting.

<figure class="sketch"><div><svg class="diagram" data-original="call-escalate" viewBox="0 0 480 200" style="max-width:600px" role="group" aria-label="Ben, an operator, gives up the call from Maya. Nobody above Ben is free, so the call joins the end of the queue and waits for a supervisor. Ben is then free and takes the call from Noah, who is at the front of the queue."><defs><marker id="d-call-escalate" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-call-escalate-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-red" d="M0 0L10 5L0 10z"/></marker><marker id="d-call-escalate-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker><marker id="d-call-escalate-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge dash c-red" data-ends="- -" d="M115 150H184"/><path class="edge c-green" data-ends="- -" d="M287 150C380 150 400 120 400 73" marker-end="url(#d-call-escalate-green)"/><path class="edge c-blue" data-ends="- -" d="M185 50C100 50 66 80 66 127" marker-end="url(#d-call-escalate-blue)"/><g class="box user" data-id="n"><rect x="186" y="29" width="100" height="42" rx="6"/><text x="236" y="56.0" font-size="17" text-anchor="middle"><tspan x="236">Noah</tspan></text></g><g class="box new" data-id="m2"><rect x="350" y="29" width="100" height="42" rx="6"/><text x="400" y="56.0" font-size="17" text-anchor="middle"><tspan x="400">Maya</tspan></text></g><g class="box net" data-id="b"><rect x="18" y="129" width="96" height="42" rx="6"/><text x="66" y="155.9" font-size="17" text-anchor="middle"><tspan x="66">Ben</tspan></text></g><g class="box gone" data-id="m"><rect x="186" y="129" width="100" height="42" rx="6"/><text x="236" y="155.9" font-size="17" text-anchor="middle"><tspan x="236">Maya</tspan></text></g><text x="172" y="23.3" font-size="15" class="small"><tspan x="172">Front of the queue</tspan></text><text x="338" y="23.3" font-size="15" class="small"><tspan x="338">Back of the queue</tspan></text><text x="4" y="36.3" font-size="15" class="small"><tspan x="4">2. Ben takes</tspan><tspan x="4" dy="18.0">Noah</tspan></text><text x="240" y="193.3" font-size="15" class="small"><tspan x="240">1. Maya waits for a supervisor</tspan></text><text x="33" y="191.3" font-size="15" class="small"><tspan x="33">Operator</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The employee</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The call that Ben gives up</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The same call, now in the queue</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A call that was already waiting</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-red dash" d="M1 9H33"/></svg><span>Ben worked on it before</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>The call joins the queue</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>Ben takes the next call</span></li></ul></div></figure>

1. Ben gives up Maya's call, and its rank changes to supervisor. The call center can't find a free supervisor or director, so the call joins the end of the queue.
2. Ben is free now, so the call center gives him Noah's call from the queue.

The code for this is in `passCallTo`, which you saw in step 4. Many people write the first half and forget the second one. Then Ben sits at his desk doing nothing while Noah listens to music.

### Giving waiting calls to a free employee

When an employee becomes free, it's tempting to take the first call from the queue. But look at this queue, a little later on the same day.

<figure class="sketch"><div><svg class="diagram" data-original="call-queue" viewBox="0 0 480 190" style="max-width:600px" role="group" aria-label="Three calls wait in the queue. Maya is first but needs a supervisor. Lena is second and Zoe is third, and an operator may take both. Ben, an operator, is free. He skips Maya and takes Lena."><defs><marker id="d-call-queue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-call-queue-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M308 83C308 140 220 154 142 154" marker-end="url(#d-call-queue-blue)"/><g class="box cache" data-id="m"><rect x="100" y="27" width="140" height="54" rx="6"/><text x="170" y="50.3" font-size="15" text-anchor="middle"><tspan x="170">Maya</tspan><tspan x="170" dy="18.0">needs supervisor</tspan></text></g><g class="box new" data-id="n"><rect x="254" y="27" width="108" height="54" rx="6"/><text x="308" y="50.3" font-size="15" text-anchor="middle"><tspan x="308">Lena</tspan><tspan x="308" dy="18.0">any level</tspan></text></g><g class="box app" data-id="z"><rect x="374" y="27" width="100" height="54" rx="6"/><text x="424" y="50.3" font-size="15" text-anchor="middle"><tspan x="424">Zoe</tspan><tspan x="424" dy="18.0">any level</tspan></text></g><g class="box net" data-id="b"><rect x="8" y="133" width="132" height="42" rx="6"/><text x="74" y="159.6" font-size="16" text-anchor="middle"><tspan x="74">Ben, operator</tspan></text></g><text x="100" y="21.3" font-size="15" class="small"><tspan x="100">Front of the queue</tspan></text><text x="406" y="21.3" font-size="15" class="small"><tspan x="406">Back</tspan></text><text x="142" y="101.3" font-size="15" class="small"><tspan x="142">Skipped</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The employee who is free</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A call that Ben may not answer</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The first call that Ben may answer</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A call that keeps waiting</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>Ben takes this call</span></li></ul></div></figure>

Maya is at the front, but an operator has already tried to help her, so she needs a supervisor. Ben is an operator and can't take her call. He shouldn't wait, though, because he can help Lena, who is next in line.

So we go through the queue from the front and take **the first call that this employee is allowed to answer**.

```java
void giveNextCallTo(Employee employee) {
    for (Call call : waiting) {
        if (call.getRank().compareTo(employee.getRank()) <= 0) {
            waiting.remove(call);
            employee.takeCall(call);
            return;
        }
    }
}
```

Maya keeps her place at the front, and the next free supervisor or director will take her call. If there is no suitable call, the loop ends and the employee stays free.

You may have heard that you mustn't remove something from a list while you are looping over it. It's safe here only because we leave the method right after that, and the loop never continues.

## The complete solution

Here are all the pieces together. You can put them in one file called `CallCenter.java`.

```java
import java.util.ArrayDeque;
import java.util.List;
import java.util.Queue;

enum Rank { OPERATOR, SUPERVISOR, DIRECTOR }

enum CallState { READY, IN_PROGRESS, COMPLETE }

class Call {
    private final String customer;
    private Rank rank = Rank.OPERATOR;
    private CallState state = CallState.READY;
    private Employee employee;

    Call(String customer) {
        this.customer = customer;
    }

    void start(Employee employee) {
        this.employee = employee;
        state = CallState.IN_PROGRESS;
    }

    void moveUpTo(Rank rank) {
        this.rank = rank;
        employee = null;
        state = CallState.READY;
    }

    void finish() {
        state = CallState.COMPLETE;
    }

    Rank getRank() {
        return rank;
    }

    @Override
    public String toString() {
        return customer + ": " + state + (employee == null ? "" : ", " + employee);
    }
}

abstract class Employee {
    private final String name;
    private final Rank rank;
    private CallCenter callCenter;
    private Call call;

    Employee(String name, Rank rank) {
        this.name = name;
        this.rank = rank;
    }

    void join(CallCenter callCenter) {
        this.callCenter = callCenter;
    }

    boolean isFree() {
        return call == null;
    }

    Rank getRank() {
        return rank;
    }

    void takeCall(Call call) {
        this.call = call;
        call.start(this);
    }

    void completeCall() {
        call.finish();
        call = null;
        callCenter.giveNextCallTo(this);
    }

    abstract void escalateCall();

    protected void passCallTo(Rank nextRank) {
        Call passed = call;
        call = null;
        passed.moveUpTo(nextRank);
        callCenter.dispatch(passed);
        callCenter.giveNextCallTo(this);
    }

    @Override
    public String toString() {
        return name;
    }
}

class Operator extends Employee {
    Operator(String name) {
        super(name, Rank.OPERATOR);
    }

    @Override
    void escalateCall() {
        passCallTo(Rank.SUPERVISOR);
    }
}

class Supervisor extends Employee {
    Supervisor(String name) {
        super(name, Rank.SUPERVISOR);
    }

    @Override
    void escalateCall() {
        passCallTo(Rank.DIRECTOR);
    }
}

class Director extends Employee {
    Director(String name) {
        super(name, Rank.DIRECTOR);
    }

    @Override
    void escalateCall() {
        throw new IllegalStateException("Directors must be able to handle any call");
    }
}

public class CallCenter {
    private final List<Employee> employees;
    private final Queue<Call> waiting = new ArrayDeque<>();

    public CallCenter(List<Employee> employees) {
        this.employees = employees;
        for (Employee employee : employees) {
            employee.join(this);
        }
    }

    public void dispatch(Call call) {
        Employee employee = findFreeEmployee(call.getRank());
        if (employee == null) {
            waiting.add(call);
        } else {
            employee.takeCall(call);
        }
    }

    private Employee findFreeEmployee(Rank lowest) {
        for (Rank rank : Rank.values()) {
            if (rank.compareTo(lowest) < 0) {
                continue;
            }
            for (Employee employee : employees) {
                if (employee.getRank() == rank && employee.isFree()) {
                    return employee;
                }
            }
        }
        return null;
    }

    void giveNextCallTo(Employee employee) {
        for (Call call : waiting) {
            if (call.getRank().compareTo(employee.getRank()) <= 0) {
                waiting.remove(call);
                employee.takeCall(call);
                return;
            }
        }
    }
}
```

Let's play through the story from this page, with two operators, one supervisor and one director.

```java
Employee asha = new Operator("Asha");
Employee ben = new Operator("Ben");
Employee carla = new Supervisor("Carla");
Employee dev = new Director("Dev");
CallCenter center = new CallCenter(List.of(asha, ben, carla, dev));

Call liam = new Call("Liam");
Call maya = new Call("Maya");
center.dispatch(liam);          // Asha answers
center.dispatch(maya);          // Ben answers
System.out.println(maya);       // Maya: IN_PROGRESS, Ben

ben.escalateCall();             // Ben can't help, so Carla takes the call
System.out.println(maya);       // Maya: IN_PROGRESS, Carla

Call zoe = new Call("Zoe");
Call omar = new Call("Omar");
Call noah = new Call("Noah");
center.dispatch(zoe);           // Ben is free again, so he answers
center.dispatch(omar);          // only Dev is free, so the director answers
center.dispatch(noah);          // nobody is free, so Noah waits
System.out.println(noah);       // Noah: READY

asha.completeCall();            // Asha finishes with Liam and takes Noah
System.out.println(liam);       // Liam: COMPLETE, Asha
System.out.println(noah);       // Noah: IN_PROGRESS, Asha
```

## Is this fast enough?

Finding a free employee means looking through the list of employees, and finding a suitable call means looking through the queue. Both are O(n), and for a few hundred people that's no problem at all, because a phone call lasts for minutes.

If the interviewer asks about a much larger call center, you can keep one list of **free** employees for each level, and one queue of waiting calls for each level. Then there is no need to skip people who are busy. When a supervisor becomes free, you compare the first operator call with the first supervisor call, and you take the one that has waited longer. It's good to mention this, but start with the simple version.

## What the interviewer may ask next

A design like this is usually followed by "what if" questions. They test whether your classes make a change easy.

| The question | How the design handles it |
|---|---|
| What if there are VIP customers? | You would replace the queue with a `PriorityQueue`, or keep a second queue that is checked first. Only `CallCenter` changes. |
| What if we add a fourth level, such as a team lead? | You would add one value to `Rank` and one small class, and change where the level below passes its calls. The code that finds a free employee stays the same. |
| What if a customer hangs up while waiting? | You would add a state such as `ABANDONED`, and the call center would remove the call from the queue. |
| Do you really need three classes for the employees? | Not necessarily. They differ only in the next level, so one `Employee` class with a rank would also work. Three classes make sense when the levels start to behave differently in more ways. |
| What if two calls arrive at the same moment? | Two threads could both see that Ben is free and give him two calls. You would need a lock in `CallCenter`, so that only one decision is made at a time. |

## Where you meet this idea again

A call center does for phone calls what a [load balancer](/system-design-interactive/load-balancer/) does for requests. It knows who is available, and it hands out the work so that nobody is overloaded while others are idle.

The waiting line is the same idea as a [message queue](/system-design-interactive/asynchronism/). When more work arrives than people can handle, it waits in order until somebody is free. Our notes on the [numbers game](/system-design-interactive/asynchronism/numbers-game/) show why such a queue must not grow forever, and it's worth asking your interviewer how many callers may wait.

## How to say it in an interview

Name the classes and their jobs before you write any code. You could say something like this:

> "I see three main classes. A Call knows its state and the lowest level that may answer it. An Employee works on one call and can complete it or escalate it. The CallCenter makes all the decisions. It looks for a free employee from the lowest allowed level upwards, and if nobody is free, the call waits in a queue. Whenever an employee becomes free, whether the call was completed or escalated, the call center gives them the oldest waiting call they are allowed to take."

## Check yourself

Try to answer these in your own words before you open the answers.

1. Why doesn't an operator look for a free supervisor directly?
2. All operators are busy, and a supervisor and a director are free. Who gets a new call?
3. What goes wrong if `completeCall` doesn't set `call` back to `null`?
4. Maya's call was escalated to the supervisors and is at the front of the queue. An operator becomes free. What happens?
5. A director becomes free, and the first call in the queue needs only an operator. Should the director take it?
6. In the code, an escalated call goes to the end of the queue if nobody can take it. Is that fair to the customer?

<details>
<summary>Show the answers</summary>

**Question 1:** The rules about who gets a call should be in one place, and that place is the call center. Otherwise every employee would have to know all the others, and a new rule would change many classes.

**Question 2:** The supervisor gets it. The call center goes up one level at a time and stops at the first person who is free.

**Question 3:** The employee looks busy forever and never gets another call. When this has happened to everybody, all new calls wait in the queue and nobody answers them.

**Question 4:** The operator skips Maya's call and takes the first call behind it that an operator may answer. Maya stays at the front and waits for a supervisor or a director.

**Question 5:** Yes. The rules say that a call goes up when nobody below is free. If an operator were free, the call wouldn't be waiting at all.

**Question 6:** It follows the rules, but you could argue that it isn't fair, because this customer has already waited once and explained the problem. You could put escalated calls at the front of the queue. This is a good question to ask your interviewer, because it's a decision about the business and not about the code.

</details>
